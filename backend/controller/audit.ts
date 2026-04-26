import { Request, Response } from 'express';
import db from '../config/db';
import fs from 'fs';
import path from 'path';

// Generate unique audit ID
const generateAuditId = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `AD-${year}-${random}`;
};

// Create new audit record
export const createAuditRecord = async (req: Request, res: Response) => {
  try {
    const {
      student_id,
      student_name,
      hostel_id,
      room_no,
      violation_type,
      description,
      date_of_incident,
      action_taken,
      guardian_contact,
      warden_contact,
      verified_by,
      remarks
    } = req.body;

    // Validation
    if (!student_id || !student_name || !hostel_id || !room_no || !violation_type || !date_of_incident) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const audit_id = generateAuditId();
    const evidence_url = req.file ? `/uploads/audit-evidence/${req.file.filename}` : null;

    const query = `
      INSERT INTO audit_records 
      (id, student_id, student_name, hostel_id, room_no, violation_type, description, 
       date_of_incident, action_taken, guardian_contact, warden_contact, verified_by, 
       evidence_url, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      audit_id,
      student_id,
      student_name,
      hostel_id,
      room_no,
      violation_type,
      description,
      date_of_incident,
      action_taken,
      guardian_contact,
      warden_contact,
      verified_by,
      evidence_url,
      remarks
    ];

    await db.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Audit record created successfully',
      payload: {
        id: audit_id,
        ...req.body,
        evidence_url
      }
    });
  } catch (error: any) {
    console.error('Error creating audit record:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating audit record',
      error: error.message
    });
  }
};

// Get all audit records
export const getAllAuditRecords = async (req: Request, res: Response) => {
  try {
    const { hostel_id, violation_type, search } = req.query;

    let query = 'SELECT * FROM audit_records WHERE 1=1';
    const values: any[] = [];

    if (hostel_id) {
      query += ' AND hostel_id = ?';
      values.push(hostel_id);
    }

    if (violation_type) {
      query += ' AND violation_type = ?';
      values.push(violation_type);
    }

    if (search) {
      query += ' AND (student_name LIKE ? OR student_id LIKE ? OR room_no LIKE ?)';
      const searchTerm = `%${search}%`;
      values.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY date_of_incident DESC';

    const [records] = await db.query(query, values);

    res.status(200).json({
      success: true,
      payload: records
    });
  } catch (error: any) {
    console.error('Error fetching audit records:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching audit records',
      error: error.message
    });
  }
};

// Get audit record by ID
export const getAuditRecordById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM audit_records WHERE id = ?';
    const [records]: any = await db.query(query, [id]);

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Audit record not found'
      });
    }

    res.status(200).json({
      success: true,
      payload: records[0]
    });
  } catch (error: any) {
    console.error('Error fetching audit record:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching audit record',
      error: error.message
    });
  }
};

// Delete audit record
export const deleteAuditRecord = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [existing]: any = await db.query('SELECT * FROM audit_records WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Audit record not found'
      });
    }

    // Delete evidence file if exists
    if (existing[0].evidence_url) {
      const filename = path.basename(existing[0].evidence_url);
      const filePath = path.join(__dirname, '..', 'uploads', 'audit-evidence', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.query('DELETE FROM audit_records WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: 'Audit record deleted successfully'
    });
  } catch (error: any) {
    console.error('Error deleting audit record:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting audit record',
      error: error.message
    });
  }
};