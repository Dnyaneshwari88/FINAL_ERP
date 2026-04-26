export const GET_LOCATIONS =
    "SELECT l.id, l.name, l.address, l.city, l.state, l.country, l.postal_code, l.manager, l.contact, l.email, l.created_on, COALESCE(u.emp_count, 0) AS emp_count FROM locations l LEFT JOIN ( SELECT work_location, COUNT(*) AS emp_count FROM users GROUP BY work_location ) u ON l.id = u.work_location";

export const GET_LOCATION_BY_ID =
    "SELECT * FROM locations WHERE id = ?";

export const GET_USERS_BY_LOCATION_ID =
    "SELECT id, email, role_id, is_admin, is_active, created_at, name, contact_number, DOB, work_location, employee_id, address FROM users WHERE work_location = ?";

export const CREATE_LOCATION =
    "INSERT INTO locations (id, name, address, city, state, country, postal_code, manager, contact, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

export const UPDATE_LOCATION =
    "UPDATE locations SET name = ?, address = ?, city = ?, state = ?, country = ?, postal_code = ?, manager = ?, contact = ?, email = ? WHERE id = ?";

export const DELETE_LOCATION =
    "DELETE FROM locations WHERE id = ?";




