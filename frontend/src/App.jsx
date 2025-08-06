import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard.jsx'
import LeadListing from './pages/LeadListing'
import LeadDetails from './pages/LeadDetails'
import LeadManagement from './pages/LeadManagement'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import CustomerManagement from './pages/CustomerManagement'
import CustomerCarShowcase from './pages/CustomerCarShowcase'
import CustomerRequests from './pages/CustomerRequests'
import SalesRequestManagement from './pages/SalesRequestManagement'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public route for login */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected routes with Layout */}
          <Route path="/*" element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  
                  {/* Lead routes - accessible to sales reps and managers */}
                  <Route path="/leads" element={
                    <ProtectedRoute requiredPermissions={['view_leads', 'view_all_leads']}>
                      <LeadListing />
                    </ProtectedRoute>
                  } />
                  
                  <Route path="/leads/:id" element={
                    <ProtectedRoute requiredPermissions={['view_leads', 'view_all_leads']}>
                      <LeadDetails />
                    </ProtectedRoute>
                  } />
                  
                  {/* Lead management - only for sales reps and managers */}
                  <Route path="/lead-management" element={
                    <ProtectedRoute requiredRoles={['salesrep', 'manager']}>
                      <LeadManagement />
                    </ProtectedRoute>
                  } />

                  {/* Analytics Dashboard - only for managers */}
                  <Route path="/analytics" element={
                    <ProtectedRoute requiredRoles={['manager']}>
                      <AnalyticsDashboard />
                    </ProtectedRoute>
                  } />

                  {/* Customer Management - for sales reps and managers */}
                  <Route path="/customers" element={
                    <ProtectedRoute requiredRoles={['salesrep', 'manager']}>
                      <CustomerManagement />
                    </ProtectedRoute>
                  } />

                  {/* Car Showcase - for customers */}
                  <Route path="/cars" element={
                    <ProtectedRoute requiredRoles={['customer']}>
                      <CustomerCarShowcase />
                    </ProtectedRoute>
                  } />

                  {/* Customer Requests - for customers */}
                  <Route path="/requests" element={
                    <ProtectedRoute requiredRoles={['customer']}>
                      <CustomerRequests />
                    </ProtectedRoute>
                  } />

                  {/* Sales Request Management - for sales reps and managers */}
                  <Route path="/sales-requests" element={
                    <ProtectedRoute requiredRoles={['salesrep', 'manager']}>
                      <SalesRequestManagement />
                    </ProtectedRoute>
                  } />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
