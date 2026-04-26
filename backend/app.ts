// backend/app.ts (restarted for delete route)
import express from 'express';
import cors from 'cors';
import config from 'config';
import router from './controller';
import auditRoutes from './routes/audit.routes';
import inventoryRoutes from './routes/inventory.routes';
import purchaseRoutes from './routes/purchase.routes';
import fs from 'fs';
import path from 'path';
import hostelRoutes from './routes/hostel.routes';
import roomTypeRoutes from './routes/roomType.routes';
import assignedRoomRoutes from './routes/assignedRoom.routes';
import studentDashboardRoutes from './routes/studentDashboard.routes';
import noticeRoutes from './routes/noticeRoutes';
import leaveRoutes from './routes/leaveRoutes';
import applicationRoutes from './routes/application.routes';
import { runMigrations } from './utils/migrate';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Create uploads directories
const uploadDir = path.join(process.cwd(), 'uploads', 'audit-evidence');
const invoiceDir = path.join(process.cwd(), 'uploads', 'invoices');
const profilePicDir = path.join(process.cwd(), 'uploads', 'profile-pictures');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created uploads directory:', uploadDir);
}
if (!fs.existsSync(invoiceDir)) {
  fs.mkdirSync(invoiceDir, { recursive: true });
  console.log('Created invoices directory:', invoiceDir);
}
if (!fs.existsSync(profilePicDir)) {
  fs.mkdirSync(profilePicDir, { recursive: true });
  console.log('Created profile pictures directory:', profilePicDir);
}

// Serve static files (uploads are saved to CWD/uploads, so serve from there)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/ping', (req, res) => res.send('pong'));

// Routes
// Routes
app.use('/api/audit', auditRoutes); // Add audit routes
app.use('/api/inventory', inventoryRoutes); // Add inventory routes
app.use('/api/purchase', purchaseRoutes); // Add purchase routes
app.use('/api/hostels', hostelRoutes); // Add hostel routes

app.use('/api/notices', noticeRoutes); // Add notice routes
app.use('/api/leaves', leaveRoutes); // Add leave routes
app.use('/api/room-types', roomTypeRoutes); // Add room type routes
app.use('/api/assigned-rooms', assignedRoomRoutes); // Add assigned room routes
app.use('/api/students', studentDashboardRoutes); // Add student dashboard routes
app.use('/api/applications', applicationRoutes); // Add application routes
app.use('/api', router);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start server
// Start server
const PORT = process.env.PORT || 3001;

app.listen(PORT, async () => {
  console.log(`alchemist:server Listening on port ${PORT}`);
  await runMigrations();
  console.log('--- Active Routes ---');
  console.log('/api/audit');
  console.log('/api/inventory');
  console.log('/api/purchase');
  console.log('/api/hostels');
  console.log('---------------------');
});

export default app;