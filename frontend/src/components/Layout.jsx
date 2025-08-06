import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  Settings,
  Car,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  User,
  BarChart3,
  MessageSquare
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, logout, hasPermission } = useAuth()

  const handleLogout = () => {
    logout()
    setUserMenuOpen(false)
  }

  const getUserInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getRoleDisplayName = (role) => {
    const roleNames = {
      customer: 'Customer',
      salesrep: 'Sales Representative',
      manager: 'Manager'
    }
    return roleNames[role] || role
  }

  const getRoleColor = (role) => {
    const colors = {
      customer: '#2563eb',
      salesrep: '#059669',
      manager: '#dc2626'
    }
    return colors[role] || '#6b7280'
  }

  return (
    <div className="app-layout">
      {/* Mobile Menu Button */}
      <button 
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          display: 'none',
          position: 'fixed',
          top: '20px',
          left: '20px',
          zIndex: 1001,
          background: 'var(--brand-primary)',
          color: 'white',
          border: 'none',
          padding: '10px',
          borderRadius: '8px',
          cursor: 'pointer'
        }}
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`sidebar ${sidebarOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.2)',
              padding: '8px',
              borderRadius: '10px',
              backdropFilter: 'blur(10px)'
            }}>
              <Car size={28} color="white" />
            </div>
            <div>
              <h1>HSR Motors</h1>
              <p>Lead Management System</p>
            </div>
          </div>
        </div>
        
        <nav>
          <ul className="nav-menu">
            <li className="nav-item">
              <NavLink 
                to="/dashboard" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <LayoutDashboard />
                <span>Dashboard</span>
                <div className="nav-indicator"></div>
              </NavLink>
            </li>
            
            {/* Lead routes - show only if user has permission */}
            {(hasPermission('view_leads') || hasPermission('view_all_leads') || hasPermission('view_own_leads')) && (
              <li className="nav-item">
                <NavLink 
                  to="/leads" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Users />
                  <span>Lead Listing</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}
            
            {/* Lead management - only for sales reps and managers */}
            {(user?.role === 'salesrep' || user?.role === 'manager') && (
              <li className="nav-item">
                <NavLink 
                  to="/lead-management" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <UserCheck />
                  <span>Lead Management</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}

            {/* Customer Management - for sales reps and managers */}
            {(user?.role === 'salesrep' || user?.role === 'manager') && (
              <li className="nav-item">
                <NavLink 
                  to="/customers" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <MessageSquare />
                  <span>Customer Management</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}

            {/* Analytics Dashboard - only for managers */}
            {user?.role === 'manager' && (
              <li className="nav-item">
                <NavLink 
                  to="/analytics" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <BarChart3 />
                  <span>Analytics</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}

            {/* Car Showcase - only for customers */}
            {user?.role === 'customer' && (
              <li className="nav-item">
                <NavLink 
                  to="/cars" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Car />
                  <span>Browse Cars</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}

            {/* Customer Requests - only for customers */}
            {user?.role === 'customer' && (
              <li className="nav-item">
                <NavLink 
                  to="/requests" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <MessageSquare />
                  <span>My Requests</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}

            {/* Sales Request Management - for sales reps and managers */}
            {(user?.role === 'salesrep' || user?.role === 'manager') && (
              <li className="nav-item">
                <NavLink 
                  to="/sales-requests" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Bell />
                  <span>Customer Requests</span>
                  <div className="nav-indicator"></div>
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        {/* Professional Sidebar Footer */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          right: '20px',
          padding: '16px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '8px'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: getRoleColor(user?.role),
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '12px',
              fontWeight: '600'
            }}>
              {user ? getUserInitials(user.name) : 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ 
                fontSize: '14px', 
                fontWeight: '600',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: '12px', opacity: '0.8' }}>
                {user ? getRoleDisplayName(user.role) : 'Role'}
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '8px 12px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '6px',
              color: 'white',
              fontSize: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)'
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.1)'
            }}
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        {/* Professional Top Bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-lg)',
          padding: 'var(--space-md) 0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-md)'
          }}>
            <button 
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                padding: '8px',
                cursor: 'pointer',
                color: 'var(--text-primary)'
              }}
            >
              <Menu size={24} />
            </button>
            <div style={{
              position: 'relative',
              maxWidth: '400px',
              flex: 1
            }}>
              <Search 
                size={16} 
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
              <input
                type="text"
                placeholder="Search leads, customers..."
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-md)'
          }}>
            <button style={{
              background: 'none',
              border: 'none',
              padding: '8px',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              position: 'relative'
            }}>
              <Bell size={20} />
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                background: 'var(--status-not-interested)',
                borderRadius: '50%'
              }}></span>
            </button>
            
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-sm) var(--space-md)',
              background: 'var(--bg-primary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-light)',
              cursor: 'pointer',
              position: 'relative'
            }}
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            >
              <div style={{
                width: '32px',
                height: '32px',
                background: getRoleColor(user?.role),
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {user ? getUserInitials(user.name) : 'U'}
              </div>
              <div style={{ display: 'none' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                  {user?.name || 'User'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {user ? getRoleDisplayName(user.role) : 'Role'}
                </div>
              </div>
              
              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: '0',
                  marginTop: '8px',
                  background: 'white',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                  minWidth: '200px',
                  zIndex: 1000
                }}>
                  <div style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border-light)'
                  }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>
                      {user?.name || 'User'}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {user?.email}
                    </div>
                    <div style={{ 
                      fontSize: '11px', 
                      color: getRoleColor(user?.role),
                      fontWeight: '600',
                      marginTop: '4px'
                    }}>
                      {user ? getRoleDisplayName(user.role) : 'Role'}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = 'var(--bg-secondary)'
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = 'none'
                    }}
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {children}
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            display: 'none'
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <style jsx={true}>{`
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: block !important;
          }
          
          .main-content .mobile-menu-btn {
            display: block !important;
          }
          
          .sidebar ~ .main-content .mobile-overlay {
            display: block !important;
          }
        }
      `}</style>
    </div>
  )
}

export default Layout
