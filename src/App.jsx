import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Toaster } from 'react-hot-toast';

// Pages
import Landing from './pages/auth/Landing';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import AdminDashboard from './pages/admin/AdminDashboard';
import Workers from './pages/admin/Workers';
import Attendance from './pages/admin/Attendance';
import Salary from './pages/admin/Salary';
import Borrows from './pages/admin/Borrows';
import History from './pages/admin/History';

import WorkerDashboard from './pages/worker/WorkerDashboard';
import MyAttendance from './pages/worker/MyAttendance';
import MySalary from './pages/worker/MySalary';

// Layouts
import AppLayout from './components/layout/AppLayout';

// Protected Route Components
const AdminRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || user.role !== 'Admin') return <Navigate to="/login" replace />;
  return <AppLayout role="Admin"><Outlet /></AppLayout>;
};

const WorkerRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || user.role !== 'Worker') return <Navigate to="/login" replace />;
  return <AppLayout role="Worker"><Outlet /></AppLayout>;
};

const GuestRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (user) {
    return <Navigate to={user.role === 'Admin' ? '/admin' : '/worker'} replace />;
  }
  return <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
          <Toaster position="top-right" />
          <Routes>
            {/* Guest Routes */}
            <Route element={<GuestRoute />}>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<AdminDashboard />} />
              <Route path="workers" element={<Workers />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="salary" element={<Salary />} />
              <Route path="borrows" element={<Borrows />} />
              <Route path="history" element={<History />} />
            </Route>

            {/* Worker Routes */}
            <Route path="/worker" element={<WorkerRoute />}>
              <Route index element={<WorkerDashboard />} />
              <Route path="attendance" element={<MyAttendance />} />
              <Route path="salary" element={<MySalary />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
