import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

const SessionExpiryNotification = () => {
  const { isTokenExpiringSoon, refreshToken, user } = useAuth()
  const [showNotification, setShowNotification] = useState(false)

  useEffect(() => {
    if (!user) {
      setShowNotification(false)
      return
    }

    const checkExpiry = () => {
      if (isTokenExpiringSoon()) {
        setShowNotification(true)
      }
    }

    // Check immediately
    checkExpiry()

    // Check every 5 minutes
    const interval = setInterval(checkExpiry, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [user, isTokenExpiringSoon])

  const handleExtendSession = () => {
    refreshToken()
    setShowNotification(false)
  }

  const handleDismiss = () => {
    setShowNotification(false)
  }

  if (!showNotification) return null

  return (
    <div className="fixed top-4 right-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-lg z-50 max-w-sm">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-yellow-800">
            Session Expiring Soon
          </h3>
          <p className="mt-1 text-sm text-yellow-700">
            Your session will expire in less than 1 hour. Would you like to extend it?
          </p>
          <div className="mt-3 flex space-x-2">
            <button
              onClick={handleExtendSession}
              className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-3 py-1.5 rounded-md font-medium transition-colors"
            >
              Extend Session
            </button>
            <button
              onClick={handleDismiss}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs px-3 py-1.5 rounded-md font-medium transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
        <div className="ml-4 flex-shrink-0">
          <button
            onClick={handleDismiss}
            className="bg-yellow-50 rounded-md inline-flex text-yellow-400 hover:text-yellow-500 focus:outline-none"
          >
            <span className="sr-only">Close</span>
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default SessionExpiryNotification