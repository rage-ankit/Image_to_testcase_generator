import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Image, 
  Globe, 
  Clock,
  Settings, 
  User, 
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const Sidebar = ({ isOpen, onToggle }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navigationItems = [
    {
      path: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard'
    },
    {
      path: '/image-analysis',
      icon: Image,
      label: 'Image Analysis'
    },
    {
      path: '/website-analysis',
      icon: Globe,
      label: 'Website Analysis'
    },
    {
      path: '/history',
      icon: Clock,
      label: 'History'
    },
    {
      path: '/settings',
      icon: Settings,
      label: 'Settings'
    },
    {
      path: '/profile',
      icon: User,
      label: 'Profile'
    }
  ]

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="sidebar-overlay"
          onClick={onToggle}
        />
      )}
      
      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Header */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <h2>CaseGenie</h2>
          </div>
          <button 
            className="sidebar-toggle mobile-only"
            onClick={onToggle}
          >
            <X size={24} />
          </button>
        </div>

        {/* User Profile */}
        <div className="sidebar-user">
          <div className="user-avatar">
            <img 
              src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=667eea&color=fff`}
              alt={user?.name || 'User'}
            />
          </div>
          <div className="user-info">
            <h4>{user?.name || 'User'}</h4>
            <p>{user?.email || 'user@example.com'}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <ul>
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) => 
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                    onClick={() => {
                      // Close sidebar on mobile after navigation
                      if (window.innerWidth <= 768) {
                        onToggle()
                      }
                    }}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="sidebar-footer">
          <button 
            className="logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile toggle button */}
      <button 
        className="sidebar-toggle mobile-toggle"
        onClick={onToggle}
      >
        <Menu size={24} />
      </button>
    </>
  )
}

export default Sidebar