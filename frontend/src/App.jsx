import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Guards
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import TurfListing from './pages/TurfListing';
import TurfDetails from './pages/TurfDetails';

// Role Dashboards
import CustomerDashboard from './pages/customer/CustomerDashboard';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
          
          {/* Global Header */}
          <Navbar />
          
          {/* Main App Body Router */}
          <main className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/listings" element={<TurfListing />} />
              <Route path="/turfs/:id" element={<TurfDetails />} />

              {/* Customer Dashboard Portal */}
              <Route 
                path="/customer/*" 
                element={
                  <ProtectedRoute>
                    <RoleRoute allowedRoles={['CUSTOMER']}>
                      <CustomerDashboard />
                    </RoleRoute>
                  </ProtectedRoute>
                } 
              />

              {/* Turf Owner Control Center */}
              <Route 
                path="/owner/*" 
                element={
                  <ProtectedRoute>
                    <RoleRoute allowedRoles={['TURF_OWNER']}>
                      <OwnerDashboard />
                    </RoleRoute>
                  </ProtectedRoute>
                } 
              />

              {/* Administrator cockpit panel */}
              <Route 
                path="/admin/*" 
                element={
                  <ProtectedRoute>
                    <RoleRoute allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </RoleRoute>
                  </ProtectedRoute>
                } 
              />
              
              {/* Fallback route */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>

          {/* Global Footer */}
          <Footer />

          {/* Alert Notification container */}
          <ToastContainer 
            position="top-right" 
            autoClose={4000} 
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />

        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
