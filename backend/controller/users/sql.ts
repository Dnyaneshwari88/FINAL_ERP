export const GET_USERS = 'SELECT users.id, users.name, email, role_id, r.name as role_name FROM users JOIN roles r ON users.role_id = r.id WHERE is_active = true'

export const GET_USER_BY_ID = 'SELECT users.*, users.name, email, role_id, r.name as role_name FROM users JOIN roles r ON users.role_id = r.id WHERE users.id = ? and is_active = true'

export const CREATE_USER = 'INSERT INTO users (id, email, role_id, temp_password, name, contact_number, DOB, work_location, employee_id, address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'

export const DELETE_USER = 'DELETE FROM users WHERE id = ?';

export const UPDATE_USER = 'UPDATE users SET email = ?, role_id = ?, name = ?, contact_number = ?, DOB = ?, work_location = ?, employee_id = ?, address = ? WHERE id = ?'
