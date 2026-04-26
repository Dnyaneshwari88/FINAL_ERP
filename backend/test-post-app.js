const axios = require('axios');

async function run() {
  const payload = {
    prnNo: 'POST-TEST-1234',
    course: 'IT',
    year: '2025',
    studentName: 'post test',
    fathersName: 'f test',
    fathersOccupation: 'none',
    mothersName: 'm test',
    mothersOccupation: 'none',
    localGuardian: '',
    guardianRelation: '',
    dateOfBirth: '2000-01-01',
    gender: 'Male',
    medicalHistory: '',
    bloodGroup: 'O+',
    permanentAddress: { cityVillage: 'c', tehsil: 't', district: 'd', state: 's', pin: 'p' },
    communicationSameAsPermanent: false,
    communicationAddress: { cityVillage: 'c', tehsil: 't', district: 'd', state: 's', pin: 'p' },
    guardianAddress: { cityVillage: 'c', tehsil: 't', district: 'd', state: 's', pin: 'p' },
    parentAadhar: '1', parentAadharMobile: '1', studentAadhar: '1', studentAadharMobile: '1',
    guardianAadhar: '', guardianAadharMobile: '', candidateEmail: 'c@c.com', parentEmail: 'p@c.com',
    alternateMobileCandidate: '', alternateMobileParent: '',
    studentId: '2'
  };

  try {
    const res = await axios.post('http://localhost:3001/api/applications', payload);
    console.log(res.data);
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
  }
}
run();
