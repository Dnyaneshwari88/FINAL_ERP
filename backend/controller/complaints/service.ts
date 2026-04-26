import pool from "../../config/db";
import { CREATE_COMPLAINT, GET_ALL_COMPLAINTS, UPDATE_COMPLAINT_STATUS, DELETE_COMPLAINT, GET_COMPLAINT_STATS } from "./sql";

export async function create_complaint_service(data: any) {
    const { roomNo, applyDate, studentName, complaintType, subject, description, attachment } = data;
    // Default status is 'Pending'
    const status = 'Pending';

    // Ensure date is in YYYY-MM-DD format if needed, but assuming input handled correctly or MySQL smart enough if YYYY-MM-DD is sent.
    // If frontend sends dd/mm/yyyy, we might need conversion. 
    // For now passing as is, assuming valid date string.

    const [result] = await pool.execute(CREATE_COMPLAINT, [
        roomNo,
        applyDate,
        studentName,
        complaintType,
        subject,
        description,
        attachment,
        status
    ]);
    return result;
}

export async function get_all_complaints_service() {
    const [rows] = await pool.execute(GET_ALL_COMPLAINTS);
    return rows;
}

export async function update_complaint_status_service(id: number, status: string) {
    const [result] = await pool.execute(UPDATE_COMPLAINT_STATUS, [status, id]);
    return result;
}

export async function delete_complaint_service(id: number) {
    const [result] = await pool.execute(DELETE_COMPLAINT, [id]);
    return result;
}

export async function get_complaint_stats_service() {
    const [rows]: any = await pool.execute(GET_COMPLAINT_STATS);
    return rows[0];
}
