import { Request, Response } from 'express';
import pool from '../config/db';

export const createRoomType = async (req: Request, res: Response) => {
    try {
        const { hostel_id, type_name, total_students, fees, facilities, description } = req.body;

        if (!hostel_id || !type_name) {
            return res.status(400).json({ message: 'Hostel ID and Type Name are required' });
        }

        // Insert room type
        const [result] = await pool.query(
            'INSERT INTO room_types (hostel_id, type_name, total_students, fees, facilities, description) VALUES (?, ?, ?, ?, ?, ?)',
            [hostel_id, type_name, total_students || 0, fees || 0, JSON.stringify(facilities || []), description || '']
        );
        const roomTypeId = (result as any).insertId;

        // Auto-generate rooms for this hostel if none exist yet
        await autoGenerateRooms(hostel_id, roomTypeId, total_students || 0);

        res.status(201).json({
            message: 'Room type created successfully',
            id: roomTypeId
        });
    } catch (error) {
        console.error('Error creating room type:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/**
 * Auto-generates rooms for a hostel when a room type is first created.
 * Rooms are numbered sequentially (1, 2, 3 … total_rooms) and spread
 * evenly across all floors. Also updates total_beds on the hostels row.
 */
async function autoGenerateRooms(
    hostelId: number,
    roomTypeId: number,
    bedsPerRoom: number
): Promise<void> {
    try {
        // Get hostel details
        const [hostelRows]: any = await pool.query(
            'SELECT total_rooms, total_floors FROM hostels WHERE id = ?',
            [hostelId]
        );
        if (!hostelRows.length) return;

        const { total_rooms, total_floors } = hostelRows[0];
        if (!total_rooms || !total_floors) return;

        // Only generate if no rooms exist for this hostel yet
        const [existingRooms]: any = await pool.query(
            'SELECT COUNT(*) as cnt FROM rooms WHERE hostel_id = ?',
            [hostelId]
        );
        if (existingRooms[0].cnt > 0) {
            console.log(`[Room Gen] Rooms already exist for hostel ${hostelId}, skipping.`);
            return;
        }

        const roomsPerFloor = Math.ceil(total_rooms / total_floors);

        // Build bulk-insert values: [hostel_id, room_type_id, room_number, floor]
        const insertValues: [number, number, string, number][] = [];
        for (let i = 1; i <= total_rooms; i++) {
            const floor = Math.min(Math.ceil(i / roomsPerFloor), total_floors);
            insertValues.push([hostelId, roomTypeId, String(i), floor]);
        }

        await pool.query(
            'INSERT INTO rooms (hostel_id, room_type_id, room_number, floor) VALUES ?',
            [insertValues]
        );

        // Recalculate and persist total_beds = total_rooms × beds_per_room
        const totalBeds = total_rooms * bedsPerRoom;
        await pool.query(
            'UPDATE hostels SET total_beds = ? WHERE id = ?',
            [totalBeds, hostelId]
        );

        console.log(
            `[Room Gen] Created ${total_rooms} rooms (${bedsPerRoom} beds each = ${totalBeds} total beds) for hostel ${hostelId}`
        );
    } catch (err: any) {
        console.error('[Room Gen] Error auto-generating rooms:', err.message);
    }
}

export const getRoomTypesByHostel = async (req: Request, res: Response) => {
    try {
        const { hostelId } = req.params;
        const [rows] = await pool.query(
            'SELECT * FROM room_types WHERE hostel_id = ? ORDER BY created_at DESC',
            [hostelId]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error fetching room types:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const getRoomTypeById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM room_types WHERE id = ?', [id]);
        if ((rows as any).length === 0) {
            return res.status(404).json({ message: 'Room type not found' });
        }
        res.json((rows as any)[0]);
    } catch (error) {
        console.error('Error fetching room type:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const deleteRoomType = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM room_types WHERE id = ?', [id]);
        res.json({ message: 'Room type deleted successfully' });
    } catch (error) {
        console.error('Error deleting room type:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
