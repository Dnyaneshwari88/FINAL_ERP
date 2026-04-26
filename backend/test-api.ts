import axios from 'axios';

const testApi = async () => {
    try {
        console.log('Testing GET http://localhost:3001/api/purchase...');
        // We expect 401 if auth is working, or 200/500 if something else.
        // If 404, then route is missing.
        const response = await axios.get('http://localhost:3001/api/purchase');
        console.log('Response status:', response.status);
        console.log('Response data:', response.data);
    } catch (error: any) {
        if (error.response) {
            console.log('Error status:', error.response.status);
            console.log('Error data:', error.response.data);
        } else {
            console.log('Error:', error.message);
        }
    }
};

testApi();
