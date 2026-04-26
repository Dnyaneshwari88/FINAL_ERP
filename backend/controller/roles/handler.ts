import { v4 as uuid } from "uuid";
import { getSuccess } from "../../utils/httpResponses";
import { create_role_service, delete_role_service, get_entities_service, get_rights_service, get_role_by_id_service, get_roles_service, update_role_service } from "./service";

export async function get_roles(_req: any, res: any, next: any) {
  try {
    const roles = await get_roles_service();
    res.json(getSuccess(roles))
  } catch (error) {
    next(error)
  }
}

export async function get_entities(_req: any, res: any, next: any) {
  try {
    const roles = await get_entities_service();
    res.json(getSuccess(roles))
  } catch (error) {
    next(error)
  }
}

export async function get_rights(_req: any, res: any, next: any) {
  try {
    const roles = await get_rights_service();
    res.json(getSuccess(roles))
  } catch (error) {
    next(error)
  }
}

export async function get_role_by_id(req: any, res: any, next: any) {
  const id = req.params.id

  try {
    const role = await (get_role_by_id_service(id));
    res.json(getSuccess(role))
  } catch (error) {
    next(error)
  }
}

export async function create_role(req: any, res: any, next: any) {
  try {
    const role = req.body;

    const id = uuid();
    role.id = id;

    await create_role_service(role);
    res.json(getSuccess());
  }
  catch (err) {
    next(err);
  }
}

export async function update_role(req: any, res: any, next: any) {
  try {
    const role = req.body;

    const id = req.params.id;
    role.id = id;

    await update_role_service(role);
    res.json(getSuccess());
  }
  catch (err) {
    next(err);
  }
}

export async function delete_role(req: any, res: any, next: any) {
  try {
    await delete_role_service(req.params.id);
    res.json(getSuccess());
  }
  catch (err) {
    next(err);
  }
}
