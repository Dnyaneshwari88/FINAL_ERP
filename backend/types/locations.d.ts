export interface User {
    id: string;
    email: string;
    role_id: string;
    is_admin: boolean;
    is_active: boolean;
    created_at: Date;
    name: string;
    contact_number: string;
    DOB: string;
    work_location: string;
    employee_id: string;
    address: string;
    location_id?: string;
}

export interface Location {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    users?: User[]; // Add this to include users
}