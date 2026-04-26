const fetch = require('node-fetch'); // Ensure node-fetch is available or use built-in fetch if node 18+

async function testLogin() {
  try {
    console.log('Testing login endpoint...');
    const response = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@hostel.com',
        password: 'password123'
      })
    });
    
    console.log('Response status:', response.status);
    const data = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.log('Fetch Error:', error.message);
    if (error.cause) console.log('Cause:', error.cause);
  }
}

testLogin();
