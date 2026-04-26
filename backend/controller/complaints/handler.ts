import { getSuccess } from "../../utils/httpResponses";
import { create_complaint_service, get_all_complaints_service, update_complaint_status_service, delete_complaint_service, get_complaint_stats_service } from "./service";

export async function create_complaint(req: any, res: any, next: any) {
    try {
        await create_complaint_service(req.body);
        return res.send(getSuccess("Complaint submitted successfully"));
    } catch (error) {
        next(error);
    }
}

export async function get_all_complaints(req: any, res: any, next: any) {
    try {
        const result = await get_all_complaints_service();
        return res.send(getSuccess(result));
    } catch (error) {
        next(error);
    }
}

export async function update_complaint_status(req: any, res: any, next: any) {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ['Pending', 'In Progress', 'Resolved'];
        if (!validStatuses.includes(status)) {
            return res.status(400).send({ status: 400, message: "Invalid status value" });
        }

        await update_complaint_status_service(parseInt(id), status);
        return res.send(getSuccess("Status updated successfully"));
    } catch (error) {
        next(error);
    }
}

export async function delete_complaint(req: any, res: any, next: any) {
    try {
        const { id } = req.params;
        await delete_complaint_service(parseInt(id));
        return res.send(getSuccess("Complaint deleted successfully"));
    } catch (error) {
        next(error);
    }
}

export async function get_complaint_stats(req: any, res: any, next: any) {
    try {
        const result = await get_complaint_stats_service();
        console.log('DEBUG: complaint stats result:', result);
        return res.send(getSuccess(result));
    } catch (error) {
        console.error('DEBUG: complaint stats error:', error);
        next(error);
    }
}
