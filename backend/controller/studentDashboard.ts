import { Request, Response } from 'express';
// Force restart
import pool from '../config/db';

// Get Dashboard Stats & Student/Defaulter Lists
export const getStudentDashboardStats = async (req: Request, res: Response) => {
    let total = 0;
    let inHostel = 0;
    let outside = 0;
    let students: any[] = [];
    let defaulters: any[] = [];

    try {
        // 1. In Hostel: All students who filled the application form (Pending, Approved, or Allocated)
        try {
            // Removing status filter so that all applicants (even Pending) are counted as requested
            const [boysRows]: any = await pool.query("SELECT COUNT(*) as count FROM boys_applications WHERE status != 'Rejected'");
            const [girlsRows]: any = await pool.query("SELECT COUNT(*) as count FROM girls_applications WHERE status != 'Rejected'");
            inHostel = (boysRows[0]?.count || 0) + (girlsRows[0]?.count || 0);
        } catch (e) {
            console.error('Error fetching In-Hostel count:', e);
        }

        // 2. Outside Hostel: Students added manually by Admin who are NOT tracked via applications
        try {
            const [outsideRows]: any = await pool.query(`
                SELECT COUNT(*) as count FROM students 
                WHERE student_id NOT IN (SELECT prn_no FROM boys_applications WHERE prn_no IS NOT NULL)
                  AND student_id NOT IN (SELECT prn_no FROM girls_applications WHERE prn_no IS NOT NULL)
            `);
            outside = outsideRows[0]?.count || 0;
        } catch (e) {
            console.error('Error fetching Outside count:', e);
        }

        // 3. Total Students: All students tracked by the system (Applicants + Manual Adds)
        total = inHostel + outside;

        // 4. Students List
        try {
            const [studentRows]: any = await pool.query(`
                SELECT s.*, r.room_number as room_no, h.name as hostel_name
                FROM students s
                LEFT JOIN rooms r ON s.allocated_room_id = r.id
                LEFT JOIN hostels h ON s.allocated_hostel_id = h.id
                WHERE s.student_id NOT IN (SELECT prn_no FROM boys_applications WHERE status = 'Rejected' AND prn_no IS NOT NULL)
                  AND s.student_id NOT IN (SELECT prn_no FROM girls_applications WHERE status = 'Rejected' AND prn_no IS NOT NULL)
                ORDER BY s.created_at DESC
            `);
            students = studentRows;
        } catch (e) {
            console.error('Error fetching students list:', e);
        }

        // 5. Defaulters List (Students with audit records)
        try {
            const [defaulterRows]: any = await pool.query(`
                SELECT student_name as name, student_id 
                FROM audit_records 
                GROUP BY student_name, student_id
                ORDER BY MAX(date_of_incident) DESC 
                LIMIT 10
            `);
            // Map to expected format
            defaulters = defaulterRows.map((row: any, index: number) => ({
                id: index + 1,
                name: row.name,
                student_id: row.student_id
            }));
        } catch (e) {
            console.error('Error fetching defaulters list:', e);
            // Fallback to empty list if query fails
        }

        res.json({
            stats: { total, inHostel, outside },
            students,
            defaulters
        });
    } catch (error) {
        console.error('Error in student stats main block:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Add New Student
export const addStudent = async (req: Request, res: Response) => {
    try {
        const { name, student_id, department, year, address, contact, email } = req.body;

        // Basic validation
        if (!name || !student_id) {
            return res.status(400).json({ message: 'Name and Student ID are required' });
        }

        // Check if student ID already exists
        const [existing]: any = await pool.query('SELECT id FROM students WHERE student_id = ?', [student_id]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'Student ID already exists' });
        }

        await pool.query(
            'INSERT INTO students (name, student_id, department, year, address, contact, email) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, student_id, department, year, address, contact, email]
        );

        res.status(201).json({ message: 'Student added successfully' });
    } catch (error) {
        console.error('Error adding student:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Remove Student
export const removeStudent = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM students WHERE id = ?', [id]);
        res.json({ message: 'Student removed successfully' });
    } catch (error) {
        console.error('Error removing student:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get Student Profile
export const getStudentProfile = async (req: Request, res: Response) => {
    try {
        const { id } = req.params; // user UUID from frontend

        // Helper: parse a JSON permanent_address into a readable flat string
        const parseAddress = (raw: any): string => {
            try {
                const addr = typeof raw === 'string' ? JSON.parse(raw) : raw;
                if (addr && addr.cityVillage) {
                    return [addr.cityVillage, addr.tehsil, addr.district, addr.state].filter(Boolean).join(', ')
                        + (addr.pin ? ` - ${addr.pin}` : '');
                }
            } catch (e) {}
            return typeof raw === 'string' ? raw : '';
        };

        // ── Step 1: resolve the login email from the UUID ──────────────────
        const [uRows]: any = await pool.query('SELECT email FROM users WHERE id = ?', [id]);
        const userEmail: string = uRows[0]?.email || '';

        // ── Step 2: fetch application data – always pick the MOST RECENT one ─
        // Without ORDER BY the UNION ALL can return an old rejected application
        // instead of the latest approved/allocated one.
        let appData: any = null;
        if (userEmail) {
            const [appRows]: any = await pool.query(`
                SELECT * FROM (
                    SELECT
                        student_name AS name, prn_no AS student_id, course AS department, year,
                        candidate_email AS email, student_aadhar_mobile AS contact,
                        parent_aadhar_mobile AS father_contact, permanent_address AS address,
                        status, created_at
                    FROM boys_applications
                    WHERE candidate_email COLLATE utf8mb4_unicode_ci = ?
                    UNION ALL
                    SELECT
                        student_name AS name, prn_no AS student_id, course AS department, year,
                        candidate_email AS email, student_aadhar_mobile AS contact,
                        parent_aadhar_mobile AS father_contact, permanent_address AS address,
                        status, created_at
                    FROM girls_applications
                    WHERE candidate_email COLLATE utf8mb4_unicode_ci = ?
                ) AS combined
                ORDER BY created_at DESC
                LIMIT 1
            `, [userEmail, userEmail]);

            if (appRows.length > 0) {
                appData = appRows[0];
                appData.address = parseAddress(appData.address);
            }
        }

        // ── Step 3: fetch students-table row (with room & hostel names) ───
        const [stuRows]: any = await pool.query(
            `SELECT s.*, r.room_number AS room_no, h.name AS hostel_name
             FROM students s
             LEFT JOIN rooms r ON s.allocated_room_id = r.id
             LEFT JOIN hostels h ON s.allocated_hostel_id = h.id
             JOIN users u ON s.email COLLATE utf8mb4_unicode_ci = u.email COLLATE utf8mb4_unicode_ci
             WHERE u.id = ? LIMIT 1`,
            [id]
        );

        if (stuRows.length > 0) {
            const student = stuRows[0];
            // Fill every blank field from the application so the profile is always complete
            if (appData) {
                if (!student.name)           student.name           = appData.name;
                if (!student.student_id)     student.student_id     = appData.student_id;
                if (!student.department)     student.department     = appData.department;
                if (!student.year)           student.year           = appData.year;
                if (!student.contact)        student.contact        = appData.contact;
                if (!student.father_contact) student.father_contact = appData.father_contact;
                if (!student.address)        student.address        = appData.address;
            }

            // ── Derive effective admission status ────────────────────────
            // Priority:
            //   1. If the student has a room allocated → 'Allocated'
            //      (a room was physically given; application status changes must not override this)
            //   2. Else use the most-recent application status (already ordered by created_at DESC)
            //   3. Else null → Dashboard shows "Enrolled Student"
            if (student.allocated_room_id) {
                student.status = 'Allocated';
            } else {
                student.status = appData?.status || null;
            }

            return res.json(student);
        }

        // ── Step 4: not in students table – serve application data directly
        if (appData) {
            appData.is_applicant = true;
            return res.json(appData);
        }

        return res.status(404).json({ message: 'Student not found' });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

export const updateStudentProfile = async (req: Request, res: Response) => {
    try {
        const { id } = req.params; // user UUID
        const { name, email, contact, father_contact, address, student_id } = req.body;
        const profilePicture = req.file ? `/uploads/profile-pictures/${req.file.filename}` : null;

        // Find existing record by email (the most reliable link to the login account)
        const [existing]: any = await pool.query('SELECT id FROM students WHERE email COLLATE utf8mb4_unicode_ci = ?', [email]);

        if (existing.length > 0) {
            let query = 'UPDATE students SET name = ?, contact = ?, father_contact = ?, address = ?, student_id = ?';
            const params: any[] = [name, contact, father_contact, address, student_id];

            if (profilePicture) {
                query += ', profile_picture = ?';
                params.push(profilePicture);
            }
            query += ' WHERE email COLLATE utf8mb4_unicode_ci = ?';
            params.push(email);
            
            await pool.query(query, params);
            return res.json({ message: 'Profile updated successfully', profilePicture });
        } else {
            const [result]: any = await pool.query(
                'INSERT INTO students (name, email, contact, father_contact, address, student_id, profile_picture) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [name, email, contact, father_contact, address, student_id || '', profilePicture]
            );
            return res.status(201).json({ message: 'Profile created successfully', id: result.insertId, profilePicture });
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
