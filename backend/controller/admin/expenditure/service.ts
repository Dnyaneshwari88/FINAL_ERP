import pool from "../../../config/db";
import { GET_ALL_EXPENDITURE, CREATE_EXPENDITURE, DELETE_EXPENDITURE } from "./sql";

export async function get_all_expenditure_service() {
    const [rows] = await pool.execute(GET_ALL_EXPENDITURE);
    return rows;
}

export async function create_expenditure_service(data: any) {
    const { hostel_id, date, category, description, amount, vendor_name, payment_mode, bill, status, remarks } = data;
    const [result] = await pool.execute(CREATE_EXPENDITURE, [hostel_id, date, category, description, amount, vendor_name, payment_mode, bill || null, status, remarks || '']);
    return result;
}

export async function delete_expenditure_service(id: number) {
    const [result] = await pool.execute(DELETE_EXPENDITURE, [id]);
    return result;
}
