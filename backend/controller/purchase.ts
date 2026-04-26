import { Request, Response } from 'express';
import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// Create a new purchase record
export const createPurchase = async (req: Request, res: Response) => {
    try {
        const {
            purchase_id,
            hostel_id,
            item_name,
            quantity,
            purchase_date,
            vendor_name,
            total_cost,
            payment_mode,
            remarks,
        } = req.body;

        const invoice_path = req.file ? req.file.path : null;

        if (!purchase_id || !hostel_id || !item_name || !quantity || !purchase_date || !total_cost) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const [existing] = await pool.query<RowDataPacket[]>('SELECT id FROM purchase WHERE purchase_id = ?', [purchase_id]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'Purchase ID already exists' });
        }

        const query = `
      INSERT INTO purchase 
      (purchase_id, hostel_id, item_name, quantity, purchase_date, vendor_name, total_cost, payment_mode, invoice_path, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            purchase_id,
            hostel_id,
            item_name,
            quantity,
            purchase_date,
            vendor_name,
            total_cost,
            payment_mode,
            invoice_path,
            remarks
        ];

        const [result] = await pool.query<ResultSetHeader>(query, values);

        res.status(201).json({
            success: true,
            message: 'Purchase record created successfully',
            payload: { id: result.insertId, ...req.body, invoice_path }
        });
    } catch (error: any) {
        console.error('Error creating purchase record:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

// Get all purchase records
export const getAllPurchases = async (req: Request, res: Response) => {
    try {
        console.log('GET /api/purchase request received');
        console.log('Query Params:', req.query);

        const { hostel_id, search } = req.query;
        let query = 'SELECT * FROM purchase WHERE 1=1';
        const params: any[] = [];

        if (hostel_id && hostel_id !== 'all') {
            query += ' AND hostel_id = ?';
            params.push(hostel_id);
        }

        if (search) {
            query += ' AND (item_name LIKE ? OR vendor_name LIKE ? OR purchase_id LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        query += ' ORDER BY created_at DESC';

        console.log('Executing query:', query, params);

        const [rows] = await pool.query<RowDataPacket[]>(query, params);

        console.log(`Found ${rows.length} records`);

        res.status(200).json({
            success: true,
            payload: rows
        });
    } catch (error: any) {
        console.error('Error fetching purchase records:', error);
        res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    }
};

// Get purchase record by ID
export const getPurchaseById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM purchase WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Purchase record not found' });
        }

        res.status(200).json({
            success: true,
            payload: rows[0]
        });
    } catch (error: any) {
        console.error('Error fetching purchase record:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Update purchase record
export const updatePurchase = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const {
            hostel_id,
            item_name,
            quantity,
            purchase_date,
            vendor_name,
            total_cost,
            payment_mode,
            remarks,
        } = req.body;

        // Check if record exists
        const [existing] = await pool.query<RowDataPacket[]>('SELECT * FROM purchase WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Purchase record not found' });
        }

        let invoice_path = existing[0].invoice_path;
        if (req.file) {
            invoice_path = req.file.path;
        }

        const query = `
      UPDATE purchase 
      SET hostel_id = ?, item_name = ?, quantity = ?, purchase_date = ?, vendor_name = ?, total_cost = ?, payment_mode = ?, invoice_path = ?, remarks = ?
      WHERE id = ?
    `;

        const values = [
            hostel_id || existing[0].hostel_id,
            item_name || existing[0].item_name,
            quantity || existing[0].quantity,
            purchase_date || existing[0].purchase_date,
            vendor_name || existing[0].vendor_name,
            total_cost || existing[0].total_cost,
            payment_mode || existing[0].payment_mode,
            invoice_path,
            remarks || existing[0].remarks,
            id
        ];

        await pool.query(query, values);

        res.status(200).json({
            success: true,
            message: 'Purchase record updated successfully'
        });
    } catch (error: any) {
        console.error('Error updating purchase record:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

// Delete purchase record
export const deletePurchase = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query<ResultSetHeader>('DELETE FROM purchase WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Purchase record not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Purchase record deleted successfully'
        });
    } catch (error: any) {
        console.error('Error deleting purchase record:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
