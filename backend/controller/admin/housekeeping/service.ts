import pool from "../../../config/db";
import { GET_ALL_HOUSEKEEPING_RECORDS, CREATE_HOUSEKEEPING_RECORD, DELETE_HOUSEKEEPING_RECORD } from "./sql";

export async function get_all_housekeeping_service() {
    const [rows] = await pool.execute(GET_ALL_HOUSEKEEPING_RECORDS);
    return rows;
}

export async function create_housekeeping_service(data: any) {
    const { studentName, hostelName, rollNo, roomNo, rating, description, attachment } = data;
    const [result] = await pool.execute(CREATE_HOUSEKEEPING_RECORD, [studentName, hostelName, rollNo, roomNo, rating, description, attachment || null]);
    return result;
}

export async function delete_housekeeping_service(id: number) {
    const [result] = await pool.execute(DELETE_HOUSEKEEPING_RECORD, [id]);
    return result;
}
