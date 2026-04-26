import { getSuccess } from "../../utils/httpResponses";
import { create_feedback_service, get_all_feedbacks_service, get_student_feedbacks_service } from "./service";

export async function create_feedback(req: any, res: any, next: any) {
    try {
        await create_feedback_service(req.body);
        return res.send(getSuccess("Feedback submitted successfully"));
    } catch (error) {
        next(error);
    }
}

export async function get_all_feedbacks(req: any, res: any, next: any) {
    try {
        const result = await get_all_feedbacks_service();
        return res.send(getSuccess(result));
    } catch (error) {
        next(error);
    }
}

export async function get_student_feedbacks(req: any, res: any, next: any) {
    try {
        // Assuming rollNo is passed as query param or we can extract from auth token if available. 
        // For now using query param for flexibility as requested.
        const { rollNo } = req.query;
        if (!rollNo) {
            // If no rollNo provided, maybe return all or empty? Returning empty for safety or handle differently.
            // But based on user request "data is reflected on the first page", presumably for that student.
            // Let's assume we might want to fetch all if no filter, but "get_all" is separate.
            // Let's alias this to get all if no rollNo, or just return empty.
            const result = await get_all_feedbacks_service();
            return res.send(getSuccess(result));
        }
        const result = await get_student_feedbacks_service(rollNo);
        return res.send(getSuccess(result));
    } catch (error) {
        next(error);
    }
}
