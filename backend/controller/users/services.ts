import db from "../../utils/db";
import { v4 as uuidv4 } from "uuid";
import {
  CREATE_USER,
  DELETE_USER,
  GET_USERS,
  GET_USER_BY_ID,
  UPDATE_USER,
} from "./sql";
import bcrypt from "bcrypt";
import resend from "../../utils/email";
import { getUserAlreadyExists } from "../../utils/httpErrors";

export async function fetch_users() {
  const users = ((await db.query(GET_USERS)) as any)[0];
  return users;
}

export async function fetch_user(id: number) {
  const users = ((await db.query(GET_USER_BY_ID, [id])) as any)[0];
  if (users.length === 0) {
    return null;
  }
  return users[0];
}

function generateTempPassword() {
  let passwordLength = 10;
  const allowedCharacters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@!&$";
  let tempPassword = "";
  for (let i = 0; i < passwordLength; i++) {
    tempPassword += allowedCharacters.charAt(
      Math.floor(Math.random() * allowedCharacters.length)
    );
  }
  return tempPassword;
}

export async function create_user(email: string, role_id: string, name: string, contact_number: string, DOB: string, work_location: string, employee_id: string, address: string) {
  const conn = await db.getConnection();

  try {
    conn.beginTransaction();
    const id = uuidv4();
    const temp_password = generateTempPassword();
    const encrypted_password = await bcrypt.hash(temp_password, 12);
    await conn.query(CREATE_USER, [
      id,
      email,
      role_id,
      encrypted_password,
      name,
      contact_number,
      DOB,
      work_location,
      employee_id,
      address,
    ]);

    const email_result = await resend.emails.send({
      from: "Support <support@nutrasupplements.in>",
      to: email,
      subject: "Welcome to our app",
      text: "Your temporary password is " + temp_password,
    });

    if (email_result.error) {
      throw email_result.error;
    }

    conn.commit();
  } catch (err: NodeJS.ErrnoException | any) {
    conn.rollback();
    if (err?.code === "ER_DUP_ENTRY") {
      throw getUserAlreadyExists();
    }
    throw err;
  }
}

export async function delete_user_service(email: string) {
  await db.query(DELETE_USER, [email]);
}

export async function update_user_service(
  email: string,
  role_id: string,
  id: string,
  name: string,
  contact_number: string,
  DOB: string,
  work_location: string,
  employee_id: string,
  address: string
) {
  await db.query(UPDATE_USER, [email, role_id, name, contact_number, DOB, work_location, employee_id, address, id]);
}
