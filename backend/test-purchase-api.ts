import http from 'http';

const testPurchaseAPI = () => {
    const postData = JSON.stringify({
        purchase_id: 'TEST-001',
        hostel_id: 'hostel1',
        item_name: 'Test Item',
        quantity: 10,
        purchase_date: '2024-01-01',
        vendor_name: 'Test Vendor',
        total_cost: 1000,
        payment_mode: 'Cash',
        remarks: 'Test'
    });

    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/purchase',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    console.log('Testing POST /api/purchase...');

    const req = http.request(options, (res) => {
        console.log('Status:', res.statusCode);

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('Response:', data);
        });
    });

    req.on('error', (err) => {
        console.error('Error:', err.message);
    });

    req.write(postData);
    req.end();
};

testPurchaseAPI();
