import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AppDataProvider } from './contexts/AppDataContext'
import { ThemeProvider } from './contexts/ThemeContext'
import AuthWrapper from './components/AuthWrapper'
import Sidebar from './components/Sidebar'
import SessionExpiryNotification from './components/SessionExpiryNotification'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ImageAnalysis from './pages/ImageAnalysis'
import WebsiteAnalysis from './pages/WebsiteAnalysis'
import History from './pages/History'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import './index.css'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth()
  
  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }
  
  return isAuthenticated ? children : <Navigate to="/auth" replace />
}

// Main App Layout Component
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { isAuthenticated } = useAuth()

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  if (!isAuthenticated) {
    return <AuthWrapper />
  }

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />
      <div className={`main-content ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <Routes>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="image-analysis" element={<ImageAnalysis />} />
          <Route path="website-analysis" element={<WebsiteAnalysis />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
      <SessionExpiryNotification />
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppDataProvider>
          <Router>
            <div className="app">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Home />} />
                <Route path="/auth" element={<AuthWrapper />} />
                <Route path="/*" element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                } />
              </Routes>
            </div>
          </Router>
        </AppDataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
