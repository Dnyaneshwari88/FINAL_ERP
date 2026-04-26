import http from 'http';

const testApi = () => {
    console.log('Testing GET http://localhost:3001/api/purchase...');

    http.get('http://localhost:3001/api/purchase', (res) => {
        console.log('Response status:', res.statusCode);

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('Response body:', data.substring(0, 200)); // Log first 200 chars
        });
    }).on('error', (err) => {
        console.error('Error:', err.message);
    });
};

testApi();
