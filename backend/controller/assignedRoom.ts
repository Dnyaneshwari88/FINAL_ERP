import { Request, Response } from 'express';
import pool from '../config/db';
import { AuthRequest } from '../common/authMiddleware';

// ─── GET all assigned rooms (with optional filters) ───────────────────────────
export const getAssignedRooms = async (req: Request, res: Response) => {
    try {
        const { hostel_id, floor, room_number } = req.query;

        let query = `
            SELECT
                r.id,
                r.hostel_id,
                r.room_number,
                r.floor,
                rt.type_name,
                rt.total_students AS capacity,
                h.name AS hostel_name,
                GROUP_CONCAT(
                    CASE WHEN ra.student_name IS NOT NULL THEN ra.student_name END
                    ORDER BY ra.bed_number
                    SEPARATOR ', '
                ) AS allocated_students,
                COUNT(ra.id) AS occupied_count
            FROM rooms r
            JOIN hostels h  ON r.hostel_id   = h.id
            JOIN room_types rt ON r.room_type_id = rt.id
            LEFT JOIN room_allocations ra ON r.id = ra.room_id
        `;

        const params: any[] = [];
        const conditions: string[] = [];

        if (hostel_id) { conditions.push('r.hostel_id = ?');    params.push(hostel_id); }
        if (floor)     { conditions.push('r.floor = ?');        params.push(floor); }
        if (room_number) { conditions.push('r.room_number LIKE ?'); params.push(`%${room_number}%`); }

        if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
        query += ' GROUP BY r.id ORDER BY CAST(r.room_number AS UNSIGNED)';

        const [rows] = await pool.query(query, params);

        const results = (rows as any[]).map((row) => ({
            ...row,
            vacancy: row.capacity - row.occupied_count,
            allocated_students: row.allocated_students
                ? row.allocated_students.split(', ')
                : []
        }));

        res.json(results);
    } catch (error) {
        console.error('Error fetching assigned rooms:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── POST /assign  – assign a student to the next available bed ───────────────
export const assignStudentToRoom = async (req: Request, res: Response) => {
    try {
        const { student_id, hostel_id } = req.body;

        if (!student_id || !hostel_id) {
            return res.status(400).json({ message: 'student_id and hostel_id are required' });
        }

        // 1. Validate student exists
        const [studentRows]: any = await pool.query(
            'SELECT id, name FROM students WHERE id = ?',
            [student_id]
        );
        if (!studentRows.length) {
            return res.status(404).json({ message: 'Student not found' });
        }
        const student = studentRows[0];

        // 2. Check student is not already assigned to a room in this hostel
        const [existing]: any = await pool.query(
            `SELECT ra.id
             FROM room_allocations ra
             JOIN rooms r ON ra.room_id = r.id
             WHERE ra.student_id = ? AND r.hostel_id = ?`,
            [student_id, hostel_id]
        );
        if (existing.length) {
            return res.status(400).json({ message: 'Student is already assigned to a room in this hostel' });
        }

        // 3. Find the first room that still has vacancy (sequential order)
        const [availableRooms]: any = await pool.query(
            `SELECT r.id, r.room_number, r.floor, rt.total_students AS capacity,
                    COUNT(ra.id) AS occupied_count
             FROM rooms r
             JOIN room_types rt ON r.room_type_id = rt.id
             LEFT JOIN room_allocations ra ON r.id = ra.room_id
             WHERE r.hostel_id = ?
             GROUP BY r.id, rt.total_students
             HAVING occupied_count < capacity
             ORDER BY CAST(r.room_number AS UNSIGNED)
             LIMIT 1`,
            [hostel_id]
        );

        if (!availableRooms.length) {
            return res.status(400).json({ message: 'No vacant beds available in this hostel' });
        }

        const room = availableRooms[0];
        const bedNumber = room.occupied_count + 1;

        // 4. Insert allocation
        await pool.query(
            'INSERT INTO room_allocations (room_id, student_id, student_name, bed_number) VALUES (?, ?, ?, ?)',
            [room.id, student.id, student.name, bedNumber]
        );

        res.json({
            message: 'Room assigned successfully',
            room_number: room.room_number,
            floor: room.floor,
            bed_number: bedNumber
        });
    } catch (error) {
        console.error('Error assigning student to room:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── DELETE /unassign/:student_id  – remove a student's room assignment ───────
export const unassignStudent = async (req: Request, res: Response) => {
    try {
        const { student_id } = req.params;
        const { hostel_id } = req.query;

        let query = `DELETE ra FROM room_allocations ra
                     JOIN rooms r ON ra.room_id = r.id
                     WHERE ra.student_id = ?`;
        const params: any[] = [student_id];

        if (hostel_id) {
            query += ' AND r.hostel_id = ?';
            params.push(hostel_id);
        }

        await pool.query(query, params);
        res.json({ message: 'Student unassigned from room successfully' });
    } catch (error) {
        console.error('Error unassigning student:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── Shared helper: fetch full room info for a student DB id ─────────────────
async function fetchRoomInfoByStudentDbId(studentDbId: number) {
    // Two-path room lookup:
    //  Path A – room_allocations.student_id = s.id  (normal: student row existed at allocation time)
    //  Path B – students.allocated_room_id          (fallback: admin allocated before student row existed,
    //                                                so room_allocations.student_id was NULL)
    // COALESCE picks Path A first; falls back to Path B automatically.
    const [rows]: any = await pool.query(
        `SELECT
             s.id                AS student_db_id,
             s.name,
             s.student_id        AS roll_no,
             s.email,
             COALESCE(NULLIF(s.department, ''), (
                 SELECT course FROM boys_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 UNION ALL
                 SELECT course FROM girls_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 LIMIT 1
             )) AS department,
             COALESCE(NULLIF(s.year, ''), (
                 SELECT year FROM boys_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 UNION ALL
                 SELECT year FROM girls_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 LIMIT 1
             )) AS year,
             s.contact,
             r.id                AS room_id,
             r.room_number,
             r.floor,
             h.name              AS hostel_name,
             rt.type_name        AS room_type,
             COALESCE(
                 ra.bed_number,
                 (SELECT ra2.bed_number FROM room_allocations ra2
                  WHERE ra2.room_id = r.id AND ra2.student_name = s.name LIMIT 1)
             )                   AS bed_number
         FROM students s
         -- Path A: explicit student_id link in room_allocations
         LEFT JOIN room_allocations ra  ON ra.student_id  = s.id
         -- Resolve the room from whichever path provides it
         LEFT JOIN rooms      r  ON r.id  = COALESCE(ra.room_id, s.allocated_room_id)
         LEFT JOIN hostels    h  ON h.id  = r.hostel_id
         LEFT JOIN room_types rt ON rt.id = r.room_type_id
         WHERE s.id = ?
           AND r.id IS NOT NULL
         LIMIT 1`,
        [studentDbId]
    );

    if (!rows.length) return null;

    const row = rows[0];

    // Roommates: all other allocations in the same room
    const [roommateRows]: any = await pool.query(
        `SELECT
             s.name,
             s.student_id AS roll_no,
             COALESCE(NULLIF(s.department, ''), (
                 SELECT course FROM boys_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 UNION ALL
                 SELECT course FROM girls_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 LIMIT 1
             )) AS department,
             COALESCE(NULLIF(s.year, ''), (
                 SELECT year FROM boys_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 UNION ALL
                 SELECT year FROM girls_applications
                 WHERE candidate_email COLLATE utf8mb4_unicode_ci = s.email
                 LIMIT 1
             )) AS year,
             s.contact,
             ra.bed_number
         FROM room_allocations ra
         JOIN students s ON ra.student_id = s.id
         WHERE ra.room_id = ? AND ra.student_id != ?
         ORDER BY ra.bed_number`,
        [row.room_id, studentDbId]
    );

    return {
        name:        row.name,
        student_id:  row.roll_no,
        department:  row.department,
        year:        row.year,
        contact:     row.contact,
        room_number: row.room_number,
        floor:       row.floor,
        bed_number:  row.bed_number,
        hostel_name: row.hostel_name,
        room_type:   row.room_type,
        roommates: roommateRows.map((rm: any) => ({
            name:       rm.name,
            student_id: rm.roll_no,
            department: rm.department,
            year:       rm.year,
            contact:    rm.contact,
            bed_number: rm.bed_number
        }))
    };
}

// ─── GET /student/:studentId  – room info for a specific student ──────────────
export const getStudentRoomInfo = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;

        // studentId may be the numeric DB id OR the roll number (student_id field)
        const isNumericId = /^\d+$/.test(studentId);

        let dbId: number;
        if (isNumericId) {
            dbId = Number(studentId);
        } else {
            const [rows]: any = await pool.query(
                'SELECT id FROM students WHERE student_id = ?',
                [studentId]
            );
            if (!rows.length) return res.status(404).json({ message: 'Student not found' });
            dbId = rows[0].id;
        }

        const info = await fetchRoomInfoByStudentDbId(dbId);
        if (!info) return res.status(404).json({ message: 'No room assignment found for this student' });

        res.json(info);
    } catch (error) {
        console.error('Error fetching student room info:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// ─── GET /student/me  – room info for the currently logged-in student ─────────
export const getMyRoomInfo = async (req: AuthRequest, res: Response) => {
    try {
        const userEmail = req.user?.email;
        if (!userEmail) return res.status(401).json({ message: 'Unauthorized' });

        // Look up the student record by email (case-insensitive)
        const [studentRows]: any = await pool.query(
            'SELECT id FROM students WHERE email COLLATE utf8mb4_unicode_ci = ?',
            [userEmail]
        );
        if (!studentRows.length) {
            return res.status(404).json({ message: 'No student record found for this account' });
        }

        const info = await fetchRoomInfoByStudentDbId(studentRows[0].id);
        if (!info) return res.status(404).json({ message: 'No room assignment found' });

        res.json(info);
    } catch (error) {
        console.error('Error fetching my room info:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
