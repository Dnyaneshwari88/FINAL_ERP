import { Request, Response } from 'express';
import pool from '../config/db';


export const getAllHostels = async (req: Request, res: Response) => {
    try {
        const query = `
            SELECT 
                h.*, 
                (
                    SELECT COUNT(*) 
                    FROM room_allocations ra 
                    JOIN rooms r ON ra.room_id = r.id 
                    WHERE r.hostel_id = h.id
                ) as dynamic_occupied,
                (
                    SELECT COALESCE(SUM(rt.total_students), 0)
                    FROM rooms r
                    JOIN room_types rt ON r.room_type_id = rt.id
                    WHERE r.hostel_id = h.id
                ) as dynamic_capacity
            FROM hostels h
            ORDER BY h.created_at DESC
        `;
        const [rows] = await pool.query(query);

        const results = (rows as any).map((hostel: any) => {
            const dynamicCapacity = Number(hostel.dynamic_capacity);
            const totalBeds = Number(hostel.total_beds) || 0;

            // Per-hostel logic: if we have dynamic capacity, use dynamic occupancy.
            // If dynamic capacity is 0 (no rooms set up), fall back to manual 'occupied' field from DB.
            let capacity = dynamicCapacity;
            let occupied = Number(hostel.dynamic_occupied);
            let vacant = 0;

            if (dynamicCapacity > 0) {
                // We have rooms, so trust the room allocations
                vacant = Math.max(0, capacity - occupied);
            } else {
                // No rooms, fall back to manual/legacy data
                capacity = totalBeds;
                occupied = Number(hostel.occupied) || 0;
                // If manual vacant is available use it, otherwise calc from total_beds
                vacant = Number(hostel.vacant) || Math.max(0, capacity - occupied);
            }

            return {
                ...hostel,
                occupied,
                vacant,
                total_beds: capacity
            };
        });

        res.json(results);
    } catch (error: any) { // Type explicitly as any to access message
        console.error('Error fetching hostels:', error);
        // If it's a SQL error, log it more clearly
        if (error.sqlMessage) console.error('SQL Error:', error.sqlMessage);

        // Return empty array instead of 500 to prevent frontend crash during development
        // This allows the page to load even if the complex query fails
        console.warn('Returning empty array due to error');
        res.json([]);
    }
};

export const getHostelById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows]: any = await pool.query('SELECT * FROM hostels WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Hostel not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('Error fetching hostel:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const createHostel = async (req: Request, res: Response) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, room_types, occupied, vacant, date } = req.body;

        const [result]: any = await connection.query(
            'INSERT INTO hostels (name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, room_types, occupied, vacant, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, JSON.stringify(room_types), occupied || 0, vacant || 0, date]
        );

        const hostelId = result.insertId;

        // Auto-generate rooms if total_rooms > 0
        if (total_rooms > 0) {
            // 1. Identify capacity from the first room type
            const types = Array.isArray(room_types) ? room_types : (typeof room_types === 'string' ? JSON.parse(room_types) : []);
            const firstType = types[0] || '1 seater';
            const capacityMatch = firstType.match(/(\d+)/);
            const capacity = capacityMatch ? parseInt(capacityMatch[0]) : (firstType === 'Dormitory' ? 10 : 1);

            // 2. Create room_type record
            const [rtResult]: any = await connection.query(
                'INSERT INTO room_types (hostel_id, type_name, total_students, fees, facilities) VALUES (?, ?, ?, ?, ?)',
                [hostelId, firstType, capacity, 0, JSON.stringify([])]
            );
            const roomTypeId = rtResult.insertId;

            // 3. Create rooms distribution across floors
            const floors = parseInt(total_floors) || 1;
            const totalRoomsCount = parseInt(total_rooms) || 0;
            const roomsPerFloor = Math.ceil(totalRoomsCount / floors) || totalRoomsCount;

            for (let i = 1; i <= totalRoomsCount; i++) {
                const currentFloor = Math.ceil(i / roomsPerFloor);
                await connection.query(
                    'INSERT INTO rooms (hostel_id, room_type_id, room_number, floor) VALUES (?, ?, ?, ?)',
                    [hostelId, roomTypeId, `${i}`, currentFloor]
                );
            }
        }

        await connection.commit();
        res.status(201).json({ message: 'Hostel and rooms created successfully', id: hostelId });
    } catch (error) {
        await connection.rollback();
        console.error('Error creating hostel:', error);
        res.status(500).json({ message: 'Server error', error: (error as any).message });
    } finally {
        connection.release();
    }
};

export const updateHostel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, room_types, occupied, vacant, date } = req.body;

        await pool.query(
            'UPDATE hostels SET name=?, owner_name=?, contact=?, email=?, address=?, total_floors=?, total_rooms=?, total_beds=?, room_types=?, occupied=?, vacant=?, date=? WHERE id=?',
            [name, owner_name, contact, email, address, total_floors, total_rooms, total_beds, JSON.stringify(room_types), occupied || 0, vacant || 0, date, id]
        );

        res.json({ message: 'Hostel updated successfully' });
    } catch (error) {
        console.error('Error updating hostel:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteHostel = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM hostels WHERE id = ?', [id]);
        res.json({ message: 'Hostel deleted successfully' });
    } catch (error) {
        console.error('Error deleting hostel:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
