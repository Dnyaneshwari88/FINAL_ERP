export const GET_ROLES = "SELECT * FROM roles";

export const GET_ROLE_BY_ID = "SELECT * FROM roles JOIN role_entity_rights ON roles.id = role_entity_rights.role_id WHERE roles.id = ?"

export const GET_ENTITIES = "SELECT * FROM entities";

export const GET_RIGHTS = "SELECT * FROM rights"

export const CREATE_ROLE = "INSERT INTO roles (id, name, `desc`) VALUES (?, ?, ?)";

export const CREATE_ROLE_ENTITY_RIGHT = "INSERT INTO role_entity_rights (role_id, entity_id, right_id) VALUES (?, ?, ?)";

export const UPDATE_ROLE = "UPDATE roles SET name = ?, `desc` = ? WHERE id = ?";

export const DELETE_ROLE = "DELETE FROM roles WHERE id = ?";

export const DELETE_ROLE_ENTITY_RIGHT = "DELETE FROM role_entity_rights WHERE role_id = ?";
