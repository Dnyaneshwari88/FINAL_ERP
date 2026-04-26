import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const testCreateHostel = async () => {
    try {
        console.log('Testing login...');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'testadmin@hostel.com',
            password: 'password123'
        });

        const token = loginResponse.data.token;
        if (!token) throw new Error('No token');
        console.log('✅ Login successful');

        console.log('Testing create hostel...');
        const hostelData = {
            name: "Test Hostel Final",
            owner_name: "Test Owner Final",
            contact: "5555555555",
            email: "final@test.com",
            address: "Final Test Address",
            total_floors: 5,
            total_rooms: 50,
            total_beds: 150,
            room_types: ["Dormitory", "1 bed"],
            date: "2023-12-01"
        };

        const response = await axios.post(`${API_URL}/hostels`, hostelData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('\n\n==========================================');
        console.log('✅ HOSTEL CREATED SUCCESSFULLY');
        console.log('ID:', response.data.id);
        console.log('==========================================\n\n');

    } catch (error: any) {
        console.error('\n\nXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');
        console.error('❌ ERROR:', error.response ? error.response.data : error.message);
        console.error('XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX\n\n');
    }
};

testCreateHostel();
