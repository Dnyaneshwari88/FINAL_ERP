import pool from "../../config/db";
import { CREATE_FEEDBACK, GET_ALL_FEEDBACKS, GET_FEEDBACK_BY_STUDENT } from "./sql";

export const create_feedback_service = async (body: any) => {
    const { studentName, hostelName, rollNo, roomNo, rating, openFeedback, attachment } = body;
    // Note: attachment is currently just a string (filename) if uploaded, handling depends on file upload middleware
    const [result] = await pool.query(CREATE_FEEDBACK, [studentName, hostelName, rollNo, roomNo, rating, openFeedback, attachment || null]);
    return result;
};

export const get_all_feedbacks_service = async () => {
    const [rows] = await pool.query(GET_ALL_FEEDBACKS);
    return rows;
};

export const get_student_feedbacks_service = async (rollNo: string) => {
    const [rows] = await pool.query(GET_FEEDBACK_BY_STUDENT, [rollNo]);
    return rows;
};
