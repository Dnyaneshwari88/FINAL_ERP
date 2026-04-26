import axios from 'axios';

const testCreateHostel = async () => {
    try {
        console.log('Logging in...');
        const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
            email: 'testadmin@hostel.com',
            password: 'password123'
        });

        console.log('Login response data:', JSON.stringify(loginResponse.data, null, 2));

        const token = loginResponse.data.token || (loginResponse.data.payload && loginResponse.data.payload.token);

        if (!token) {
            throw new Error('Token not found in login response');
        }

        console.log('✅ Logged in, token received');

        console.log('Creating hostel...');
        const response = await axios.post('http://localhost:3001/api/hostels', {
            name: 'Test Hostel',
            owner_name: 'Test Owner',
            contact: '1234567890',
            email: 'test@example.com',
            address: 'Test Address',
            total_floors: 2,
            total_rooms: 10,
            total_beds: 20,
            room_types: ['1 bed', '2 beds']
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        console.log('✅ Hostel created:', response.data);
    } catch (error: any) {
        console.error('❌ Error:', error.response ? error.response.data : error.message);
    }
};

testCreateHostel();
