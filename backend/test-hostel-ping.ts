import axios from 'axios';

const testPing = async () => {
    try {
        console.log('Pinging hostel routes...');
        const response = await axios.get('http://localhost:3001/api/hostels/ping');
        console.log('✅ Ping response:', response.data);
    } catch (error: any) {
        console.error('❌ Ping failed:', error.response ? error.response.status : error.message);
    }
};

testPing();
