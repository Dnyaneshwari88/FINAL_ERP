import axios from 'axios';

const testDirect = async () => {
    try {
        console.log('Pinging direct route...');
        const response = await axios.get('http://localhost:3001/api/test-direct');
        console.log('✅ Direct ping response:', response.data);
    } catch (error: any) {
        console.error('❌ Direct ping failed:', error.response ? error.response.status : error.message);
    }
};

testDirect();
