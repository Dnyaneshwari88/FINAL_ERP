import { getSuccess } from "../../utils/httpResponses";
import { update_bank_details_service, update_company_details_service, get_company_details_service, get_bank_details_service } from "./service";

export async function update_company_details(req: any, res: any, next: any) {
    try {
        const details = req.body;

        await update_company_details_service(details);

        return res.send(getSuccess("Company details updated successfully"))
    } catch (error) {
        next(error);
    }
}

export async function update_bank_details(req: any, res: any, next: any) {
    try {
        const details = req.body;

        await update_bank_details_service(details);

        return res.send(getSuccess("Bank details updated successfully"))
    } catch (error) {
        next(error);
    }
}


export async function get_company_details(_req: any, res: any, next: any) {
    try {
        const company_details = await get_company_details_service();

        return res.send(getSuccess(company_details))
    } catch (error) {
        next(error);
    }
}

export async function get_bank_details(_req: any, res: any, next: any) {
    try {
        const bank_details = await get_bank_details_service();

        return res.send(getSuccess(bank_details))
    } catch (error) {
        next(error);
    }
}
