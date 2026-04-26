const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');

async function run() {
  const form = new FormData();
  form.append('name', 'k test');
  form.append('email', 'k@test.com');
  form.append('profilePicture', fs.readFileSync('package.json'), 'package.json'); // Dummy file

  try {
    const res = await axios.put('http://localhost:3001/api/students/profile/BI15', form, {
      headers: { ...form.getHeaders() }
    });
    console.log(res.data);
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
  }
}
run();
