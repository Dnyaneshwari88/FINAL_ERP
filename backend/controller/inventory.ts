import { Request, Response } from 'express';
import db from '../config/db';

// Generate unique ID
const generateInventoryId = (): string => {
    const date = new Date();
    const year = date.getFullYear();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `INV-${year}-${random}`;
};

// Create Inventory Item
export const createInventoryItem = async (req: Request, res: Response) => {
    try {
        const {
            hostel_id,
            item_name,
            quantity,
            category,
            purchase_date,
            item_condition,
            remarks
        } = req.body;

        if (!hostel_id || !item_name || !quantity || !category) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        const id = generateInventoryId();

        const query = `
      INSERT INTO inventory 
      (id, hostel_id, item_name, quantity, category, purchase_date, item_condition, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const values = [
            id,
            hostel_id,
            item_name,
            quantity,
            category,
            purchase_date || null,
            item_condition || 'New',
            remarks || ''
        ];

        await db.query(query, values);

        res.status(201).json({
            success: true,
            message: 'Inventory item created successfully',
            payload: { id, ...req.body }
        });
    } catch (error: any) {
        console.error('Error creating inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating inventory item',
            error: error.message
        });
    }
};

// Get All Inventory Items
export const getAllInventoryItems = async (req: Request, res: Response) => {
    try {
        const { hostel_id, category, search } = req.query;

        let query = 'SELECT * FROM inventory WHERE 1=1';
        const values: any[] = [];

        if (hostel_id && hostel_id !== 'all') {
            query += ' AND hostel_id = ?';
            values.push(hostel_id);
        }

        if (category) {
            query += ' AND category = ?';
            values.push(category);
        }

        if (search) {
            query += ' AND (item_name LIKE ? OR id LIKE ?)';
            const searchTerm = `%${search}%`;
            values.push(searchTerm, searchTerm);
        }

        query += ' ORDER BY created_at DESC';

        const [items] = await db.query(query, values);

        res.status(200).json({
            success: true,
            payload: items
        });
    } catch (error: any) {
        console.error('Error fetching inventory items:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching inventory items',
            error: error.message
        });
    }
};

// Get Inventory Item by ID
export const getInventoryItemById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [items]: any = await db.query('SELECT * FROM inventory WHERE id = ?', [id]);

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        res.status(200).json({
            success: true,
            payload: items[0]
        });
    } catch (error: any) {
        console.error('Error fetching inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching inventory item',
            error: error.message
        });
    }
};

// Update Inventory Item
export const updateInventoryItem = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const {
            hostel_id,
            item_name,
            quantity,
            category,
            purchase_date,
            item_condition,
            remarks
        } = req.body;

        const query = `
        UPDATE inventory 
        SET hostel_id = ?, item_name = ?, quantity = ?, category = ?, 
            purchase_date = ?, item_condition = ?, remarks = ?
        WHERE id = ?
      `;

        const values = [
            hostel_id,
            item_name,
            quantity,
            category,
            purchase_date,
            item_condition,
            remarks,
            id
        ];

        const [result]: any = await db.query(query, values);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Inventory item updated successfully',
            payload: { id, ...req.body }
        });
    } catch (error: any) {
        console.error('Error updating inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating inventory item',
            error: error.message
        });
    }
};

// Delete Inventory Item
export const deleteInventoryItem = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const [result]: any = await db.query('DELETE FROM inventory WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inventory item not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Inventory item deleted successfully'
        });
    } catch (error: any) {
        console.error('Error deleting inventory item:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting inventory item',
            error: error.message
        });
    }
};
