import { getSuccess } from "../../../utils/httpResponses";
import { get_all_expenditure_service, create_expenditure_service, delete_expenditure_service } from "./service";

export async function get_all_expenditure(req: any, res: any, next: any) {
    try {
        const result = await get_all_expenditure_service();
        return res.send(getSuccess(result));
    } catch (error) {
        next(error);
    }
}

export async function create_expenditure(req: any, res: any, next: any) {
    try {
        await create_expenditure_service(req.body);
        return res.send(getSuccess("Expenditure record created successfully"));
    } catch (error) {
        next(error);
    }
}

export async function delete_expenditure(req: any, res: any, next: any) {
    try {
        const { id } = req.params;
        await delete_expenditure_service(id);
        return res.send(getSuccess("Expenditure record deleted successfully"));
    } catch (error) {
        next(error);
    }
}
