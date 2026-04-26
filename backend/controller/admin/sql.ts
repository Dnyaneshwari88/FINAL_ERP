export const UPDATE_COMPANY_DETAILS = `UPDATE company_details SET name = ?, address = ?, FSSAI = ?, GSTIN = ?, primary_contact = ?, secondary_contact = ?, email = ?, state = ?, code = ?`;

export const UPDATE_COMPANY_BANK_DETAILS = `UPDATE bank_details SET name = ?, pan = ?, bank_name = ?, account_number = ?, branch_and_code = ?`;

export const GET_COMPANY_DETAILS = `SELECT * FROM company_details LIMIT 1`;

export const GET_BANK_DETAILS = `SELECT * FROM bank_details LIMIT 1`;
