import fs from 'fs';
const path = 'c:/Users/dnyan/Desktop/HOSTEL_ERP/Hostel-ERP/backend/controller/studentDashboard.ts';
let content = fs.readFileSync(path, 'utf8');

// Replace the JOINs and WHEREs with COLLATE
content = content.replace(
  'JOIN users u ON s.email = u.email',
  'JOIN users u ON s.email COLLATE utf8mb4_unicode_ci = u.email COLLATE utf8mb4_unicode_ci'
);

content = content.replace(
  'FROM boys_applications WHERE candidate_email = ? OR student_id = ?',
  'FROM boys_applications WHERE candidate_email COLLATE utf8mb4_unicode_ci = ? OR student_id = ?'
);

content = content.replace(
  'FROM girls_applications WHERE candidate_email = ? OR student_id = ?',
  'FROM girls_applications WHERE candidate_email COLLATE utf8mb4_unicode_ci = ? OR student_id = ?'
);

content = content.replace(
  'FROM students WHERE email = ?',
  'FROM students WHERE email COLLATE utf8mb4_unicode_ci = ?'
);

content = content.replace(
    "query += ' WHERE email = ?';",
    "query += ' WHERE email COLLATE utf8mb4_unicode_ci = ?';"
);

fs.writeFileSync(path, content);
console.log('Successfully updated studentDashboard.ts with COLLATE fixes.');
