import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const testAddHostelV2 = async () => {
    try {
        console.log('Testing login...');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'testadmin@hostel.com',
            password: 'password123'
        });
        const token = loginResponse.data.token;
        console.log('✅ Login successful');

        console.log('Testing Create Hostel V2 (Int ID, Occupied, Vacant)...');
        const hostelData = {
            name: "Hostel V2 Refactored",
            owner_name: "Refactor Owner",
            contact: "1122334455",
            email: "v2@refactor.com",
            address: "V2 Lane",
            total_floors: 4,
            total_rooms: 40,
            total_beds: 120,
            room_types: ["1 bed", "2 beds"],
            occupied: 10,
            vacant: 30,
            date: "2024-01-01"
        };

        const createResponse = await axios.post(`${API_URL}/hostels`, hostelData, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('✅ Hostel Created:', createResponse.data);
        console.log('ID Type:', typeof createResponse.data.id);

        if (typeof createResponse.data.id === 'number') {
            console.log('✅ ID is a number');
        } else {
            console.log('⚠️ ID is NOT a number:', createResponse.data.id);
        }

        // Verify List
        const listResponse = await axios.get(`${API_URL}/hostels`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const createdHostel = listResponse.data.find((h: any) => h.id === createResponse.data.id);

        if (createdHostel) {
            console.log('✅ Hostel found in list');
            console.log(`Occupied: ${createdHostel.occupied}, Vacant: ${createdHostel.vacant}`);
            if (createdHostel.occupied === 10 && createdHostel.vacant === 30) {
                console.log('✅ Occupied/Vacant values match');
            } else {
                console.log('❌ Occupied/Vacant values mismatch');
            }
        } else {
            console.log('❌ Hostel not found in list');
        }

    } catch (error: any) {
        console.error('❌ Error Message:', error.message);
        if (error.response) {
            console.error('❌ Response Status:', error.response.status);
            console.error('❌ Response Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('❌ No response received (Server down?)');
        } else {
            console.error('❌ Setup Error:', error);
        }
    }
};

testAddHostelV2();
