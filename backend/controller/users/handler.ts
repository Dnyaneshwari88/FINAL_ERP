import { getBadRequest, getNotFound } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import { create_user, delete_user_service, fetch_user, fetch_users, update_user_service } from "./services";

export async function get_users(_req: any, res: any, next: any) {
  try {
    const users = await fetch_users();

    res.json(getSuccess(users));
  } catch (err) {
    next(err);
  }
}

export async function get_user_by_id(req: any, res: any, next: any) {
  try {
    const user = await fetch_user(req.params.id)
    if (!user) {
      return next(getNotFound("User not found"))
    }

    res.json(getSuccess(user));
  }
  catch (err) {
    next(err);
  }
}

export async function create_new_user(req: any, res: any, next: any) {
  const user = req.body;
  try {
    await create_user(
      user.email,
      user.role_id,
      user.name,
      user.contact_number,
      user.DOB,
      user.work_location,
      user.employee_id,
      user.address
    );


    res.json(getSuccess("User created"));
  } catch (err) {
    next(err);
  }
}

export async function delete_user(req: any, res: any, _next: any) {
  try {
    const id = req.params.id;
    if (!id) {
      return res.json(getBadRequest("User id is required"))
    }
    await delete_user_service(id);
    res.json(getSuccess("User deleted"));
  }
  catch (err) {
    res.json(getBadRequest("Failed to delete user"));
  }
}

export async function update_user(req: any, res: any, _next: any) {
  try {
    const id = req.params.id;

    const user = req.body;
    await update_user_service(user.email, user.role_id, id, user.name, user.contact_number, user.DOB, user.work_location, user.employee_id, user.address);

    res.json(getSuccess("User updated"));
  }
  catch (err) {
    res.json(getBadRequest("Failed to update user"));
  }
}

export async function request_change(req: any, res: any, next: any) {
  try {
    const { email, name } = req.body;
    if (!email || !name) {
      return next(getBadRequest("Email and name are required"))
    }


    res.json(getSuccess("Request sent"));
  }
  catch (err) {
    res.json(getBadRequest("Failed to send request"));
  }
}
