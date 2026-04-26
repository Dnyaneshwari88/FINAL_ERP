
import axios from 'axios';

async function testFetch() {
    try {
        const response = await axios.get('http://localhost:3000/api/complaints/get-all');
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testFetch();
