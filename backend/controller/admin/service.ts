import db from "../../utils/db";
import { UPDATE_COMPANY_BANK_DETAILS, UPDATE_COMPANY_DETAILS, GET_COMPANY_DETAILS, GET_BANK_DETAILS } from "./sql";

export async function update_company_details_service(data: any) {
  console.log(data)
  await db.execute(UPDATE_COMPANY_DETAILS, [
    data?.name,
    data?.address,
    data?.FSSAI,
    data?.GSTIN,
    data?.primary_contact,
    data?.secondary_contact,
    data?.email,
    data?.state,
    data?.code
  ])
}

export async function update_bank_details_service(data: any) {
  await db.execute(UPDATE_COMPANY_BANK_DETAILS, [
    data?.name,
    data?.pan,
    data?.bank_name,
    data?.account_number,
    data?.branch_and_code
  ])
}

export async function get_company_details_service() {
  const company_details = (await db.query(GET_COMPANY_DETAILS) as any)[0][0];

  return company_details;
}

export async function get_bank_details_service() {
  const bank_details = (await db.query(GET_BANK_DETAILS) as any)[0][0];

  return bank_details;
}
