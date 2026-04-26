import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

const testGetHostels = async () => {
    try {
        console.log('Testing login...');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: 'testadmin@hostel.com',
            password: 'password123'
        });
        const token = loginResponse.data.token;
        console.log('✅ Login successful');

        console.log('Testing Get Hostels...');
        const response = await axios.get(`${API_URL}/hostels`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Response Status:', response.status);
        console.log('Hostels Count:', response.data.length);
        if (response.data.length > 0) {
            console.log('First Hostel Sample:', JSON.stringify(response.data[0], null, 2));
        }

    } catch (error: any) {
        console.error('❌ Error:', error.response ? error.response.data : error.message);
    }
};

testGetHostels();
