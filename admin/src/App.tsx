import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import Products from './pages/products';
import Orders from './pages/orders';
import Inventory from './pages/inventory';
import Bookings from './pages/bookings';

// Protected Route wrapper component
const ProtectedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('admin_token');
  const user = localStorage.getItem('admin_user');

  if (!token || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Persistent Left Sidebar Navigation */}
      <Sidebar />

      {/* Main Page Layout Container */}
      <div className="flex-1 flex flex-col pl-64">
        {/* Top Header Panel */}
        <Header />

        {/* Dynamic Nested Content */}
        <main className="flex-1 pt-24 pb-12 px-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Login route */}
        <Route path="/admin/login" element={<Login />} />

        {/* Protected dashboard endpoints */}
        <Route path="/admin/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        <Route path="/admin/products" element={<ProtectedLayout><Products /></ProtectedLayout>} />
        <Route path="/admin/orders" element={<ProtectedLayout><Orders /></ProtectedLayout>} />
        <Route path="/admin/inventory" element={<ProtectedLayout><Inventory /></ProtectedLayout>} />
        <Route path="/admin/bookings" element={<ProtectedLayout><Bookings /></ProtectedLayout>} />

        {/* Fallbacks redirections */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </Router>
  );
};
export default App;
