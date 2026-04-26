import http from 'http';

const testApi = () => {
    console.log('Testing GET http://localhost:3001/api/inventory/ping...');

    http.get('http://localhost:3001/api/inventory/ping', (res) => {
        console.log('Response status:', res.statusCode);

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('Response body:', data);
        });
    }).on('error', (err) => {
        console.error('Error:', err.message);
    });
};

testApi();
