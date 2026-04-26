import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from 'sonner';

// Auth Pages
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Layout
import DashboardLayout from './layout/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Admin Pages
import AdminDashboard from './pages/admin/dashboard/Dashboard';
import Admission from './pages/admin/admission/Admission';
import Inventory from './pages/admin/inventory/Inventory';
import AddInventoryItem from './pages/admin/inventory/AddInventoryItem';
import AddPurchaseRecord from './pages/admin/inventory/AddPurchaseRecord';
import Rooms from './pages/admin/rooms/Rooms';
import AddHostel from './pages/admin/rooms/AddHostel';
import AddRoomType from './pages/admin/rooms/AddRoomType';
import RoomTypeDetails from './pages/admin/rooms/RoomTypeDetails';
import HostelDetails from './pages/admin/rooms/HostelDetails';
import Attendance from './pages/admin/attendance/Attendance';
import Audit from './pages/admin/audit/Audit';
import Maintenance from './pages/admin/maintenance/Maintenance';
import Complaints from './pages/admin/complaints/Complaints';

// Student Pages
import StudentDashboard from "@/pages/student";
import ApplicationForm from "@/pages/student/ApplicationForm";
import StudentRooms from "@/pages/student/Rooms";
import StudentLeave from "@/pages/student/Leave";
import StudentComplaints from "@/pages/student/Complaints";
import StudentHousekeeping from "@/pages/student/Housekeeping";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors expand={true} />
      <Routes>
        {/* ========== PUBLIC ROUTES ========== */}
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/reset-password" element={<ResetPassword />} />

        {/* ========== ADMIN ROUTES ========== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* All these routes render INSIDE DashboardLayout via <Outlet /> */}
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="admission" element={<Admission />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="inventory/purchase" element={<Inventory />} />
          <Route path="inventory/allocation" element={<Inventory />} />
          <Route path="inventory/add" element={<AddInventoryItem />} />
          <Route path="inventory/purchase/add" element={<AddPurchaseRecord />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/add" element={<AddHostel />} />
          <Route path="rooms/edit/:id" element={<AddHostel />} />
          <Route path="rooms/add-room-type" element={<AddRoomType />} />
          <Route path="rooms/type/:id" element={<RoomTypeDetails />} />
          <Route path="rooms/:id" element={<HostelDetails />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="audit" element={<Audit />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="maintenance/housekeeping" element={<Maintenance />} />
          <Route path="complaints" element={<Complaints />} />
        </Route>

        {/* ========== RECTOR ROUTES ========== */}
        <Route
          path="/rector/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Rector']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<div className="p-6">Rector Dashboard - Coming Soon</div>} />
        </Route>

        {/* ========== STUDENT ROUTES ========== */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['Student']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="application" element={<ApplicationForm />} />
          <Route path="rooms" element={<StudentRooms />} />
          <Route path="leave" element={<StudentLeave />} />
          <Route path="complaints" element={<StudentComplaints />} />
          <Route path="housekeeping" element={<StudentHousekeeping />} />
        </Route>

        {/* ========== DEFAULT & 404 ========== */}
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
