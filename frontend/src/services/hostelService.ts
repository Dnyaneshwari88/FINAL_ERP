import api from './api';

export interface Hostel {
    id: number | string; // Supporting both for transition, but mainly number now
    name: string;
    owner_name: string;
    contact: string;
    email: string;
    address: string;
    total_floors: number;
    total_rooms: number;
    total_beds: number;
    room_types: string[];
    occupied: number;
    vacant: number;
    date?: string;
    created_at: string;
}

export const getAllHostels = async () => {
    const response = await api.get('/hostels');
    return response.data;
};

export const getHostelById = async (id: string) => {
    const response = await api.get(`/hostels/${id}`);
    return response.data;
};

export const createHostel = async (data: Omit<Hostel, 'id' | 'created_at'>) => {
    const response = await api.post('/hostels', data);
    return response.data;
};

export const updateHostel = async (id: string | number, hostelData: any) => {
    const response = await api.put(`/hostels/${id}`, hostelData);
    return response.data;
};

// Room Types API

export interface RoomType {
    id: number;
    hostel_id: number;
    type_name: string;
    total_students: number;
    fees: number;
    facilities: string[]; // Handled as array in frontend, JSON in backend
    description?: string;
}

export const createRoomType = async (data: any) => {
    // Ensure description is passed
    const response = await api.post('/room-types', data);
    return response.data;
};

export const getRoomTypesByHostel = async (hostelId: string | number) => {
    const response = await api.get(`/room-types/hostel/${hostelId}`);
    return response.data; // Backend returns array of rows
};

export const getRoomTypeById = async (id: string | number) => {
    const response = await api.get(`/room-types/${id}`);
    return response.data;
};

export const deleteRoomType = async (id: number) => {
    const response = await api.delete(`/room-types/${id}`);
    return response.data;
};

// Assigned Rooms API

export interface AssignedRoom {
    id: number;
    hostel_id: number;
    room_number: string;
    floor: number;
    type_name: string;
    capacity: number;
    hostel_name: string;
    allocated_students: string[];
    occupied_count: number;
    vacancy: number;
}

export const getAssignedRooms = async (queryParams: { hostel_id?: string, floor?: string, room_number?: string }) => {
    const response = await api.get('/assigned-rooms', { params: queryParams });
    return response.data;
};

export interface StudentRoomInfo {
    name: string;
    student_id: string;
    department: string;
    year: string;
    contact: string;
    room_number: string;
    floor: number;
    bed_number: number;
    hostel_name: string;
    room_type: string;
    roommates: Array<{
        name: string;
        student_id: string;
        department: string;
        year: string;
        contact: string;
        bed_number: number;
    }>;
}

// Assign a student (by DB id) to the next available bed in a hostel
export const assignStudentToRoom = async (student_id: number, hostel_id: number) => {
    const response = await api.post('/assigned-rooms/assign', { student_id, hostel_id });
    return response.data;
};

// Remove a student's room assignment
export const unassignStudent = async (student_id: number, hostel_id?: number) => {
    const response = await api.delete(`/assigned-rooms/unassign/${student_id}`, {
        params: hostel_id ? { hostel_id } : {}
    });
    return response.data;
};

// Get room + roommate info for any student by DB id or roll number
export const getStudentRoomInfo = async (studentId: string | number): Promise<StudentRoomInfo> => {
    const response = await api.get(`/assigned-rooms/student/${studentId}`);
    return response.data;
};

// Get room + roommate info for the currently logged-in student (uses JWT token)
export const getMyRoomInfo = async (): Promise<StudentRoomInfo> => {
    const response = await api.get('/assigned-rooms/student/me');
    return response.data;
};

export const deleteHostel = async (id: string) => {
    const response = await api.delete(`/hostels/${id}`);
    return response.data;
};

// Student Dashboard APIs
export interface Student {
    id: number;
    name: string;
    student_id: string; // Roll No
    department: string;
    year: string;
    address: string;
    contact: string;
    email: string;
}

export const getStudentDashboard = async () => {
    const response = await api.get('/students/dashboard');
    return response.data;
};

export const addStudent = async (studentData: any) => {
    const response = await api.post('/students/add', studentData);
    return response.data;
};


export const removeStudent = async (id: number) => {
    const response = await api.delete(`/students/remove/${id}`);
    return response.data;
};

// Notice APIs
export interface Notice {
    id: number;
    reference_id: string;
    date: string;
    title: string;
    description: string;
    file_path: string;
    created_at: string;
}

export const getNotices = async () => {
    const response = await api.get('/notices');
    return response.data;
};

export const addNotice = async (formData: FormData) => {
    const response = await api.post('/notices/add', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const deleteNotice = async (id: number) => {
    const response = await api.delete(`/notices/${id}`);
    return response.data;
};

// Leave APIs
export interface Leave {
    id: number;
    student_id: string;
    leave_id: string;
    apply_date: string;
    from_date: string;
    to_date: string;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    approved_by: string;
    remark: string;
}

export const applyLeave = async (leaveData: any) => {
    const response = await api.post('/leaves/apply', leaveData);
    return response.data;
};

export const getStudentLeaves = async (studentId: string) => {
    const response = await api.get(`/leaves/student/${studentId}`);
    return response.data;
};

// Student Profile APIs
export const getStudentProfile = async (id: string) => {
    const response = await api.get(`/students/profile/${id}`);
    return response.data;
};

export const updateStudentProfile = async (id: string, data: any) => {
    const response = await api.put(`/students/profile/${id}`, data);
    return response.data;
};
