import { Role } from "../../types/roles";
import db from "../../utils/db";
import { CREATE_ROLE, CREATE_ROLE_ENTITY_RIGHT, DELETE_ROLE, DELETE_ROLE_ENTITY_RIGHT, GET_ENTITIES, GET_RIGHTS, GET_ROLES, GET_ROLE_BY_ID, UPDATE_ROLE } from "./sql";

export async function get_roles_service() {
  const roles = (await db.query(GET_ROLES) as any)[0];
  if (!roles) {
    return null;
  }

  return roles;
}

export async function get_entities_service() {
  const roles = (await db.query(GET_ENTITIES) as any)[0];
  if (!roles) {
    return null;
  }

  return roles;
}

export async function get_rights_service() {
  const rights = (await db.query(GET_RIGHTS) as any)[0];
  if (!rights) {
    return null;
  }

  return rights;
}

export async function get_role_by_id_service(id: string) {
  const roles = (await db.query(GET_ROLE_BY_ID, [id]) as any)[0];
  if (!roles) {
    return null;
  }

  let role: {
    id: string,
    name: string,
    desc: string,
    entity_rights: {
    [entity_id: string]: {
        id: string;
        rights?: {
            [right_code: string]: boolean;
        }
    }};
  } = {
    id: roles[0].id,
    name: roles[0].name,
    desc: roles[0].desc,
    entity_rights: {}
  }


  roles.forEach((r: { entity_id: string, role_id: string, right_id: string }) => {
    if (!role.entity_rights[r.entity_id]) {
      role.entity_rights[r.entity_id] = {
        id: r.entity_id,
        rights: {},
      };
    }
    // @ts-ignore
    role.entity_rights[r.entity_id].rights[r.right_id] = true;
  })

  return role;
}

export async function create_role_service(role: Role) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(CREATE_ROLE, [role.id, role.name, role.desc]);

    role.entity_rights?.forEach(entity_right => {
      Object.keys(entity_right?.rights ?? {}).forEach(right => {
        if (entity_right?.rights?.[right] == true) {
          conn.query(CREATE_ROLE_ENTITY_RIGHT, [role.id, entity_right.id, right])
        }
      })
    })

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function update_role_service(role: Role) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(UPDATE_ROLE, [role.name, role.desc, role.id]);

    await conn.query(DELETE_ROLE_ENTITY_RIGHT, [role.id])

    role.entity_rights?.forEach(entity_right => {
      Object.keys(entity_right?.rights).forEach(right => {
        if (entity_right?.rights?.[right] == true) {
          conn.query(CREATE_ROLE_ENTITY_RIGHT, [role.id, entity_right.id, right])
        }
      })
    })

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function delete_role_service(id: string) {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    await conn.query(DELETE_ROLE_ENTITY_RIGHT, [id])

    await conn.query(DELETE_ROLE, [id]);

    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

