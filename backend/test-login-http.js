const http = require('http');

const data = JSON.stringify({
  email: 'admin@hostel.com',
  password: 'password123'
});

const options = {
  hostname: '127.0.0.1',
  port: 3001,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

console.log('Sending request to http://127.0.0.1:3001/api/auth/login');

const req = http.request(options, (res) => {
  console.log(`StatusCode: ${res.statusCode}`);

  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.write(data);
req.end();
