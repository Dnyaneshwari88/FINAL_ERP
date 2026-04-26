export const GET_USER =
  "SELECT u.id, u.email, u.name, u.password, u.temp_password, u.is_admin, e.code as entity_code, rer.entity_id, ri.code as right_code, rer.right_id FROM users u LEFT JOIN role_entity_rights rer ON u.role_id = rer.role_id JOIN entities e ON rer.entity_id = e.id JOIN rights ri ON rer.right_id = ri.id WHERE u.email = ? AND is_active = true";

export const GET_ADMIN_TOKEN_USER =
  "SELECT u.id, u.email, u.name, u.password, u.is_admin, e.code as entity_code, rer.entity_id, ri.code as right_code, rer.right_id FROM users u LEFT JOIN role_entity_rights rer ON u.role_id = rer.role_id JOIN entities e ON rer.entity_id = e.id JOIN rights ri ON rer.right_id = ri.id WHERE admin_token = ? AND admin_otp = ? AND admin_token_expiry >= NOW() AND is_active = true";

export const GET_USER_BY_RESET_TOKEN =
  "SELECT u.id, u.email, u.name, u.password, u.is_admin, e.code as entity_code, rer.entity_id, ri.code as right_code, rer.right_id FROM users u LEFT JOIN role_entity_rights rer ON u.role_id = rer.role_id JOIN entities e ON rer.entity_id = e.id JOIN rights ri ON rer.right_id = ri.id WHERE reset_token = ? AND reset_token_expiry >= NOW() AND is_active = true";

export const UPDATE_USER_WITH_TEMP_PASSWORD =
  "UPDATE users SET password = ?, temp_password = NULL WHERE id = ? AND is_active = true";

export const UPDATE_ADMIN_LOGIN =
  "UPDATE users SET admin_token = ?, admin_token_expiry = ?, admin_otp = ? WHERE email = ? AND is_active = true";

export const DELETE_ADMIN_LOGIN =
  "UPDATE users SET admin_token = NULL, admin_token_expiry = NULL, admin_otp = NULL WHERE email = ? AND is_active = true";

export const UPDATE_RESET_TOKEN =
  "UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ? AND is_active = true";

export const DELETE_RESET_TOKEN =
  "UPDATE users SET reset_token = NULL, reset_token_expiry = NULL WHERE email = ? AND is_active = true";

export const UPDATE_PASSWORD_BY_RESET_TOKEN =
  "UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE reset_token = ? AND reset_token_expiry >= NOW() AND is_active = true";
