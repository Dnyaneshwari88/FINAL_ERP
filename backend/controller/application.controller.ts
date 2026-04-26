import { Request, Response } from 'express';
import pool from '../config/db';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const STUDENT_ROLE_ID = 'b824cd0a-ce10-11f0-81e3-beeb6dbb4b94';
const DEFAULT_PASS = '123456';

/**
 * Syncs all matching fields from an application submission into the students table.
 * Creates a new student row if one doesn't exist for this email, or updates the
 * existing row so the profile is always in sync with the latest application data.
 */
async function syncStudentFromApplication(data: any): Promise<void> {
  try {
    const parsedAddress = (() => {
      try {
        const addr = typeof data.permanentAddress === 'string'
          ? JSON.parse(data.permanentAddress)
          : data.permanentAddress;
        if (addr && addr.cityVillage) {
          return `${addr.cityVillage}, ${addr.district}, ${addr.state} - ${addr.pin}`;
        }
        return '';
      } catch { return ''; }
    })();

    const [existing]: any = await pool.query(
      'SELECT id FROM students WHERE email COLLATE utf8mb4_unicode_ci = ?',
      [data.candidateEmail]
    );

    if (existing.length > 0) {
      await pool.query(
        `UPDATE students SET name = ?, student_id = ?, department = ?, year = ?,
         address = ?, contact = ?, father_contact = ?
         WHERE email COLLATE utf8mb4_unicode_ci = ?`,
        [
          data.studentName, data.prnNo, data.course, data.year,
          parsedAddress, data.studentAadharMobile, data.parentAadharMobile,
          data.candidateEmail
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO students (name, student_id, department, year, address, contact, father_contact, email)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.studentName, data.prnNo, data.course, data.year,
          parsedAddress, data.studentAadharMobile, data.parentAadharMobile,
          data.candidateEmail
        ]
      );
    }
  } catch (err: any) {
    console.error('[syncStudentFromApplication] Failed to sync student profile:', err.message);
  }
}

const getTableName = (gender: string) => {
  const g = gender?.toLowerCase() || '';
  return (g === 'male' || g === 'boy') ? 'boys_applications' : 'girls_applications';
};

export const submitApplication = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const id = crypto.randomUUID();
    const table = getTableName(data.gender);
    // Store studentId as UUID string directly (do NOT parseInt - user IDs are UUIDs)
    const studentId = data.studentId || null;
    
    await pool.query(
      `INSERT INTO ${table} (
        id, student_id, prn_no, course, year, student_name, fathers_name, fathers_occupation,
        mothers_name, mothers_occupation, local_guardian, guardian_relation, date_of_birth,
        gender, blood_group, medical_history,
        permanent_address, communication_address, guardian_address,
        parent_aadhar, parent_aadhar_mobile, student_aadhar, student_aadhar_mobile,
        guardian_aadhar, guardian_aadhar_mobile, candidate_email, parent_email,
        alternate_mobile_candidate, alternate_mobile_parent, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        id, studentId, data.prnNo, data.course, data.year, data.studentName, data.fathersName, data.fathersOccupation,
        data.mothersName, data.mothersOccupation, data.localGuardian || null, data.guardianRelation || null,
        data.dateOfBirth, data.gender, data.bloodGroup, data.medicalHistory || null,
        JSON.stringify(data.permanentAddress),
        JSON.stringify(data.communicationAddress),
        data.guardianAddress ? JSON.stringify(data.guardianAddress) : null,
        data.parentAadhar, data.parentAadharMobile, data.studentAadhar, data.studentAadharMobile,
        data.guardianAadhar || null, data.guardianAadharMobile || null,
        data.candidateEmail, data.parentEmail,
        data.alternateMobileCandidate || null, data.alternateMobileParent || null
      ]
    );

    // Sync all matching fields to the students table (INSERT or UPDATE)
    await syncStudentFromApplication(data);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { id }
    });
  } catch (error: any) {
    console.error('Error submitting application:', error);
    require('fs').writeFileSync('submit_error.log', String(error) + '\\n' + JSON.stringify(error, Object.getOwnPropertyNames(error)));
    res.status(500).json({ success: false, message: 'Failed to submit application', error: error.message || error });
  }
};

export const updateApplication = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const table = getTableName(data.gender);

    // If gender wasn't passed, we'd have to try both tables. For safety let's try both sequentially if no rows affected
    let [result]: any = await pool.query(
      `UPDATE ${table} SET 
        prn_no=?, course=?, year=?, student_name=?, fathers_name=?, fathers_occupation=?,
        mothers_name=?, mothers_occupation=?, local_guardian=?, guardian_relation=?, date_of_birth=?,
        gender=?, blood_group=?, medical_history=?,
        permanent_address=?, communication_address=?, guardian_address=?,
        parent_aadhar=?, parent_aadhar_mobile=?, student_aadhar=?, student_aadhar_mobile=?,
        guardian_aadhar=?, guardian_aadhar_mobile=?, candidate_email=?, parent_email=?,
        alternate_mobile_candidate=?, alternate_mobile_parent=?
      WHERE id = ?`,
      [
        data.prnNo, data.course, data.year, data.studentName, data.fathersName, data.fathersOccupation,
        data.mothersName, data.mothersOccupation, data.localGuardian || null, data.guardianRelation || null,
        data.dateOfBirth, data.gender, data.bloodGroup, data.medicalHistory || null,
        JSON.stringify(data.permanentAddress),
        JSON.stringify(data.communicationAddress),
        data.guardianAddress ? JSON.stringify(data.guardianAddress) : null,
        data.parentAadhar, data.parentAadharMobile, data.studentAadhar, data.studentAadharMobile,
        data.guardianAadhar || null, data.guardianAadharMobile || null,
        data.candidateEmail, data.parentEmail,
        data.alternateMobileCandidate || null, data.alternateMobileParent || null,
        id
      ]
    );

    if (result.affectedRows === 0 && data.gender) {
      // It might be in the other table if they changed gender or something
      const otherTable = table === 'boys_applications' ? 'girls_applications' : 'boys_applications';
      [result] = await pool.query(
        `UPDATE ${otherTable} SET 
          prn_no=?, course=?, year=?, student_name=?, fathers_name=?, fathers_occupation=?,
          mothers_name=?, mothers_occupation=?, local_guardian=?, guardian_relation=?, date_of_birth=?,
          gender=?, blood_group=?, medical_history=?,
          permanent_address=?, communication_address=?, guardian_address=?,
          parent_aadhar=?, parent_aadhar_mobile=?, student_aadhar=?, student_aadhar_mobile=?,
          guardian_aadhar=?, guardian_aadhar_mobile=?, candidate_email=?, parent_email=?,
          alternate_mobile_candidate=?, alternate_mobile_parent=?
        WHERE id = ?`,
        [
          data.prnNo, data.course, data.year, data.studentName, data.fathersName, data.fathersOccupation,
          data.mothersName, data.mothersOccupation, data.localGuardian || null, data.guardianRelation || null,
          data.dateOfBirth, data.gender, data.bloodGroup, data.medicalHistory || null,
          JSON.stringify(data.permanentAddress),
          JSON.stringify(data.communicationAddress),
          data.guardianAddress ? JSON.stringify(data.guardianAddress) : null,
          data.parentAadhar, data.parentAadharMobile, data.studentAadhar, data.studentAadharMobile,
          data.guardianAadhar || null, data.guardianAadharMobile || null,
          data.candidateEmail, data.parentEmail,
          data.alternateMobileCandidate || null, data.alternateMobileParent || null,
          id
        ]
      );
    }

    // Sync all matching fields to the students table (INSERT or UPDATE)
    if (result.affectedRows > 0) {
      await syncStudentFromApplication(data);

      // --- NEW: Automatically create User Account if not exists ---
      const [existingUser]: any = await pool.query('SELECT id FROM users WHERE email = ?', [data.candidateEmail]);
      if (existingUser.length === 0) {
        const hashedPassword = await bcrypt.hash(DEFAULT_PASS, 10);
        await pool.query(
          'INSERT INTO users (id, email, password, full_name, role_id, is_active) VALUES (UUID(), ?, ?, ?, ?, 1)',
          [data.candidateEmail, hashedPassword, data.studentName, STUDENT_ROLE_ID]
        );
        console.log(`Successfully provisioned account for: ${data.candidateEmail}`);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully'
    });
  } catch (error: any) {
    console.error('Error updating application:', error);
    require('fs').writeFileSync('update_error.log', String(error) + '\\n' + JSON.stringify(error, Object.getOwnPropertyNames(error)));
    require('fs').writeFileSync('update_error.log', String(error) + '\n' + JSON.stringify(error, Object.getOwnPropertyNames(error)));
    res.status(500).json({ success: false, message: 'Failed to update application', error: error.message || error });
  }
};

export const getMyApplication = async (req: Request, res: Response) => {
  try {
    const studentId = req.query.studentId as string | undefined;
    const email = req.query.email as string | undefined;

    console.log(`Fetching application for StudentId: ${studentId}, Email: ${email}`);

    // If both are missing or empty, return immediately to prevent matching the first row in the DB
    if (!studentId?.trim() && !email?.trim()) {
      return res.status(200).json({
        success: true,
        data: null
      });
    }

    let rows: any[] = [];

    // 1. Primary lookup: by student_id (UUID string)
    if (studentId?.trim()) {
      const [r]: any = await pool.query(`
        SELECT * FROM boys_applications WHERE student_id = ?
        UNION ALL
        SELECT * FROM girls_applications WHERE student_id = ?
        ORDER BY created_at DESC LIMIT 1
      `, [studentId, studentId]);
      rows = r;
    }

    // 2. Fallback to email lookup if no record found by student_id
    if (rows.length === 0 && email?.trim()) {
      const [r]: any = await pool.query(`
        SELECT * FROM boys_applications WHERE candidate_email = ?
        UNION ALL
        SELECT * FROM girls_applications WHERE candidate_email = ?
        ORDER BY created_at DESC LIMIT 1
      `, [email, email]);
      rows = r;
    }

    res.status(200).json({
      success: true,
      data: rows[0] || null
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch application', error });
  }
};

export const getApplications = async (req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.*, r.room_number, r.floor, h.name as hostel_name
      FROM boys_applications b
      LEFT JOIN rooms r ON b.allocated_room_id = r.id
      LEFT JOIN hostels h ON b.allocated_hostel_id = h.id
      UNION ALL
      SELECT g.*, r.room_number, r.floor, h.name as hostel_name
      FROM girls_applications g
      LEFT JOIN rooms r ON g.allocated_room_id = r.id
      LEFT JOIN hostels h ON g.allocated_hostel_id = h.id
      ORDER BY created_at DESC
    `);
    
    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch applications', error });
  }
};

export const getApplicationById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const [rows]: any = await pool.query(`
      SELECT b.*, r.room_number, r.floor, h.name as hostel_name
      FROM boys_applications b
      LEFT JOIN rooms r ON b.allocated_room_id = r.id
      LEFT JOIN hostels h ON b.allocated_hostel_id = h.id
      WHERE b.id = ?
      UNION ALL
      SELECT g.*, r.room_number, r.floor, h.name as hostel_name
      FROM girls_applications g
      LEFT JOIN rooms r ON g.allocated_room_id = r.id
      LEFT JOIN hostels h ON g.allocated_hostel_id = h.id
      WHERE g.id = ?
    `, [id, id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    
    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch application', error });
  }
};

export const updateApplicationStatus = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    await connection.beginTransaction();

    // 1. Get current application data to check previous status and allocation
    let [appRows]: any = await connection.query('SELECT * FROM boys_applications WHERE id = ?', [id]);
    let tableName = 'boys_applications';
    if (appRows.length === 0) {
      [appRows] = await connection.query('SELECT * FROM girls_applications WHERE id = ?', [id]);
      tableName = 'girls_applications';
    }

    if (appRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = appRows[0];

    // 2. If moving AWAY from Allocated status, clean up bed allocation
    if (application.status === 'Allocated' && status !== 'Allocated') {
      if (application.allocated_room_id) {
        // Find the student ID from the application PRN to update the student module
        const [sRows]: any = await connection.query('SELECT id FROM students WHERE student_id = ?', [application.prn_no]);
        const studentDbId = sRows.length > 0 ? sRows[0].id : null;

        await connection.query(
          'DELETE FROM room_allocations WHERE room_id = ? AND student_name = ?',
          [application.allocated_room_id, application.student_name]
        );

        if (studentDbId) {
          await connection.query(
            'UPDATE students SET allocated_hostel_id = NULL, allocated_room_id = NULL WHERE id = ?',
            [studentDbId]
          );
        }
        console.log(`✅ Freed up Room ${application.allocated_room_id} for ${application.student_name}`);
      }
      // Also clear allocation fields in application record
      await connection.query(
        `UPDATE ${tableName} SET allocated_hostel_id = NULL, allocated_room_id = NULL WHERE id = ?`,
        [id]
      );
    }

    // 3. Update the status
    await connection.query(`UPDATE ${tableName} SET status = ? WHERE id = ?`, [status, id]);

    // 4. If status is Approved, sync into students table without overwriting profile_picture
    if (status === 'Approved') {
      const parsedAddress = (() => {
        try {
          const addr = typeof application.permanent_address === 'string'
            ? JSON.parse(application.permanent_address)
            : application.permanent_address;
          return `${addr.cityVillage}, ${addr.district}, ${addr.state} - ${addr.pin}`;
        } catch { return ''; }
      })();

      // Look up by email (most reliable link) then by PRN as fallback
      const [byEmail]: any = await connection.query(
        'SELECT id FROM students WHERE email COLLATE utf8mb4_unicode_ci = ?',
        [application.candidate_email]
      );
      const [byPrn]: any = await connection.query(
        'SELECT id FROM students WHERE student_id = ?',
        [application.prn_no]
      );
      const existingId = byEmail[0]?.id || byPrn[0]?.id || null;

      if (existingId) {
        // Row exists – update all fields EXCEPT profile_picture so the photo is never lost
        await connection.query(
          `UPDATE students SET name = ?, student_id = ?, department = ?, year = ?,
           address = ?, contact = ?, father_contact = ?, email = ?
           WHERE id = ?`,
          [
            application.student_name, application.prn_no, application.course, application.year,
            parsedAddress, application.student_aadhar_mobile, application.parent_aadhar_mobile,
            application.candidate_email, existingId
          ]
        );
      } else {
        // No row yet – create one (profile_picture starts as NULL; student uploads later)
        await connection.query(
          `INSERT INTO students
             (name, student_id, department, year, address, contact, father_contact, email, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            application.student_name, application.prn_no, application.course, application.year,
            parsedAddress, application.student_aadhar_mobile, application.parent_aadhar_mobile,
            application.candidate_email
          ]
        );
      }
    }
    // NOTE: On Rejection we deliberately do NOT delete the students row.
    // The student may have uploaded a profile photo and filled in their details —
    // deleting the row would destroy that data. The application status = 'Rejected'
    // is already used to exclude them from admin student lists, so the row can stay.

    await connection.commit();
    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`
    });
  } catch (error: any) {
    await connection.rollback();
    console.error('Error updating application status:', error);
    res.status(500).json({ success: false, message: 'Failed to update status', error: error.message });
  } finally {
    connection.release();
  }
};

export const deleteApplication = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    await connection.beginTransaction();

    // 1. Find application and check allocation
    let [appRows]: any = await connection.query('SELECT * FROM boys_applications WHERE id = ?', [id]);
    let tableName = 'boys_applications';
    if (appRows.length === 0) {
      [appRows] = await connection.query('SELECT * FROM girls_applications WHERE id = ?', [id]);
      tableName = 'girls_applications';
    }

    if (appRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = appRows[0];

    // 2. Clean up room allocation if exists
    if (application.allocated_room_id) {
      await connection.query(
        'DELETE FROM room_allocations WHERE room_id = ? AND student_name = ?',
        [application.allocated_room_id, application.student_name]
      );
    }

    // 3. Delete the application record
    await connection.query(`DELETE FROM ${tableName} WHERE id = ?`, [id]);

    await connection.commit();
    res.status(200).json({ success: true, message: 'Application deleted successfully' });

  } catch (error: any) {
    await connection.rollback();
    console.error('Error deleting application:', error);
    res.status(500).json({ success: false, message: 'Failed to delete application', error: error.message });
  } finally {
    connection.release();
  }
};

export const allocateHostel = async (req: Request, res: Response) => {
  const connection = await pool.getConnection();
  try {
    const { id } = req.params;
    const { hostelId } = req.body;

    if (!hostelId) {
      return res.status(400).json({ success: false, message: 'Hostel ID is required' });
    }

    await connection.beginTransaction();

    // 1. Find the application and identify gender
    let [appRows]: any = await connection.query('SELECT * FROM boys_applications WHERE id = ?', [id]);
    let tableName = 'boys_applications';
    
    if (appRows.length === 0) {
      [appRows] = await connection.query('SELECT * FROM girls_applications WHERE id = ?', [id]);
      tableName = 'girls_applications';
    }

    if (appRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const application = appRows[0];

    // 2. Check if rooms exist for this hostel; if not, auto-initialize them based on hostel capacity
    let [rooms]: any = await connection.query(`
      SELECT r.*, rt.total_students as capacity,
      (SELECT COUNT(*) FROM room_allocations WHERE room_id = r.id) as current_occupancy
      FROM rooms r
      JOIN room_types rt ON r.room_type_id = rt.id
      WHERE r.hostel_id = ?
      ORDER BY r.floor ASC, r.room_number ASC
    `, [hostelId]);

    if (rooms.length === 0) {
      // Auto-initialization logic
      const totalRooms = application.total_rooms || 0; // These columns don't exist in appRows, need to get from hostel
      const [hRows]: any = await connection.query('SELECT total_rooms, total_beds FROM hostels WHERE id = ?', [hostelId]);
      const hostelInfo = hRows[0];
      
      if (hostelInfo && hostelInfo.total_rooms > 0) {
        console.log(`Auto-initializing ${hostelInfo.total_rooms} rooms for hostel ${hostelId}`);
        
        // a. Ensure a room type exists
        let [rtRows]: any = await connection.query('SELECT id FROM room_types WHERE hostel_id = ? LIMIT 1', [hostelId]);
        let roomTypeId;
        if (rtRows.length === 0) {
          const bedsPerRoom = Math.max(1, Math.floor(hostelInfo.total_beds / hostelInfo.total_rooms));
          const [rtResult]: any = await connection.query(
            'INSERT INTO room_types (hostel_id, type_name, total_students, fees, facilities) VALUES (?, ?, ?, ?, ?)',
            [hostelId, 'Standard', bedsPerRoom, 0, JSON.stringify([])]
          );
          roomTypeId = rtResult.insertId;
        } else {
          roomTypeId = rtRows[0].id;
        }

        // b. Create rooms
        for (let i = 1; i <= hostelInfo.total_rooms; i++) {
          await connection.query(
            'INSERT INTO rooms (hostel_id, room_type_id, room_number, floor) VALUES (?, ?, ?, ?)',
            [hostelId, roomTypeId, `Room ${i}`, Math.ceil(i / 10)]
          );
        }

        // c. Re-fetch rooms after initialization
        [rooms] = await connection.query(`
          SELECT r.*, rt.total_students as capacity,
          (SELECT COUNT(*) FROM room_allocations WHERE room_id = r.id) as current_occupancy
          FROM rooms r
          JOIN room_types rt ON r.room_type_id = rt.id
          WHERE r.hostel_id = ?
          ORDER BY r.floor ASC, r.room_number ASC
        `, [hostelId]);
      }
    }

    if (rooms.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'No rooms configured for this hostel and auto-initialization failed.' });
    }

    // 3. Find the first room with vacancy
    const targetRoom = rooms.find((r: any) => r.current_occupancy < r.capacity);

    if (!targetRoom) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'No vacant beds available in this hostel' });
    }

    // 4. Perform allocation
    // a. Find matching record in students table (by PRN) to link it
    const [studentRows]: any = await connection.query('SELECT id FROM students WHERE student_id = ?', [application.prn_no]);
    const studentDbId = studentRows.length > 0 ? studentRows[0].id : null;

    // b. Determine bed number based on current occupancy
    const bedNumber = targetRoom.current_occupancy + 1;

    // c. Add to room_allocations
    await connection.query(
      'INSERT INTO room_allocations (room_id, student_id, student_name, bed_number) VALUES (?, ?, ?, ?)',
      [targetRoom.id, studentDbId, application.student_name, bedNumber]
    );

    // d. Update application record
    await connection.query(
      `UPDATE ${tableName} SET status = 'Allocated', allocated_hostel_id = ?, allocated_room_id = ? WHERE id = ?`,
      [hostelId, targetRoom.id, id]
    );

    // e. Update student module (student record)
    if (studentDbId) {
      await connection.query(
        'UPDATE students SET allocated_hostel_id = ?, allocated_room_id = ? WHERE id = ?',
        [hostelId, targetRoom.id, studentDbId]
      );
    }

    await connection.commit();

    res.status(200).json({
      success: true,
      message: `Successfully allocated ${application.student_name} to Room ${targetRoom.room_number} (Floor ${targetRoom.floor})`,
      data: {
        room_number: targetRoom.room_number,
        floor: targetRoom.floor
      }
    });

  } catch (error: any) {
    await connection.rollback();
    console.error('Error in allocateHostel:', error);
    res.status(500).json({ success: false, message: 'Failed to allocate hostel', error: error.message });
  } finally {
    connection.release();
  }
};
