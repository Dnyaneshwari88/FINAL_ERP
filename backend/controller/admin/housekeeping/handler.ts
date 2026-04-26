import { getSuccess } from "../../../utils/httpResponses";
import { get_all_housekeeping_service, create_housekeeping_service, delete_housekeeping_service } from "./service";

export async function get_all_housekeeping(req: any, res: any, next: any) {
    try {
        const result = await get_all_housekeeping_service();
        return res.send(getSuccess(result));
    } catch (error) {
        next(error);
    }
}

export async function create_housekeeping(req: any, res: any, next: any) {
    try {
        await create_housekeeping_service(req.body);
        return res.send(getSuccess("Housekeeping record created successfully"));
    } catch (error) {
        next(error);
    }
}

export async function delete_housekeeping(req: any, res: any, next: any) {
    try {
        const { id } = req.params;
        await delete_housekeeping_service(id);
        return res.send(getSuccess("Housekeeping record deleted successfully"));
    } catch (error) {
        next(error);
    }
}
