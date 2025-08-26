import React, { createContext, useContext, useState, useEffect } from 'react'
import { dbHelpers } from '../services/database'
import db from '../services/database'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Function to refresh the authentication token (extend session)
  const refreshToken = () => {
    const authToken = localStorage.getItem('authToken')
    if (authToken && user) {
      // Update the timestamp to extend the session by another 24 hours
      localStorage.setItem('tokenTimestamp', Date.now().toString())
    }
  }

  // Function to check if token is about to expire (within 1 hour)
  const isTokenExpiringSoon = () => {
    const tokenTimestamp = localStorage.getItem('tokenTimestamp')
    if (!tokenTimestamp) return false
    
    const now = Date.now()
    const tokenAge = now - parseInt(tokenTimestamp)
    const twentyThreeHours = 23 * 60 * 60 * 1000 // 23 hours in milliseconds
    
    return tokenAge > twentyThreeHours
  }

  // Check for existing user session on app load
  useEffect(() => {
    const loadUser = async () => {
      try {
        // Initialize database first
        await db.init()
        
        // Get the authentication token from localStorage
        const authToken = localStorage.getItem('authToken')
        const tokenTimestamp = localStorage.getItem('tokenTimestamp')
        
        if (authToken && tokenTimestamp) {
          const now = Date.now()
          const tokenAge = now - parseInt(tokenTimestamp)
          const twentyFourHours = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
          
          // Check if token is still valid (less than 24 hours old)
          if (tokenAge < twentyFourHours) {
            const savedUser = await dbHelpers.getUser(authToken)
            if (savedUser) {
              setUser(savedUser)
            } else {
              // If user not found, clear the invalid session
              localStorage.removeItem('authToken')
              localStorage.removeItem('tokenTimestamp')
            }
          } else {
            // Token expired, clear session
            localStorage.removeItem('authToken')
            localStorage.removeItem('tokenTimestamp')
          }
        }
      } catch (error) {
        console.error('Error loading user from database:', error)
        // Clear potentially corrupted session data
        localStorage.removeItem('authToken')
        localStorage.removeItem('tokenTimestamp')
      }
      setIsLoading(false)
    }
    
    loadUser()
  }, [])

  // Auto-refresh token when user is active (every 30 minutes)
  useEffect(() => {
    if (!user) return

    const refreshInterval = setInterval(() => {
      if (isTokenExpiringSoon()) {
        refreshToken()
        console.log('Authentication token refreshed automatically')
      }
    }, 30 * 60 * 1000) // Check every 30 minutes

    return () => clearInterval(refreshInterval)
  }, [user])

  // Refresh token on user activity (mouse move, click, keypress)
  useEffect(() => {
    if (!user) return

    const handleUserActivity = () => {
      if (isTokenExpiringSoon()) {
        refreshToken()
      }
    }

    // Add event listeners for user activity
    window.addEventListener('mousemove', handleUserActivity)
    window.addEventListener('click', handleUserActivity)
    window.addEventListener('keypress', handleUserActivity)
    window.addEventListener('scroll', handleUserActivity)

    return () => {
      window.removeEventListener('mousemove', handleUserActivity)
      window.removeEventListener('click', handleUserActivity)
      window.removeEventListener('keypress', handleUserActivity)
      window.removeEventListener('scroll', handleUserActivity)
    }
  }, [user])

  const login = async (email, password) => {
    setIsLoading(true)
    try {
      // Simulate API call - replace with actual authentication
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data - replace with actual user data from API
      const userData = {
        id: Date.now(),
        email,
        name: email.split('@')[0],
        avatar: `https://ui-avatars.com/api/?name=${email.split('@')[0]}&background=667eea&color=fff`
      }
      
      setUser(userData)
      await dbHelpers.saveUser(userData)
      // Store authentication token with timestamp for 24-hour session
      localStorage.setItem('authToken', userData.id.toString())
      localStorage.setItem('tokenTimestamp', Date.now().toString())
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    } finally {
      setIsLoading(false)
    }
  }

  const signup = async (name, email, password) => {
    setIsLoading(true)
    try {
      // Simulate API call - replace with actual registration
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock user data - replace with actual user data from API
      const userData = {
        id: Date.now(),
        email,
        name,
        avatar: `https://ui-avatars.com/api/?name=${name}&background=667eea&color=fff`
      }
      
      setUser(userData)
      await dbHelpers.saveUser(userData)
      // Store authentication token with timestamp for 24-hour session
      localStorage.setItem('authToken', userData.id.toString())
      localStorage.setItem('tokenTimestamp', Date.now().toString())
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      const authToken = localStorage.getItem('authToken')
      if (authToken) {
        const currentUser = await dbHelpers.getUser(parseInt(authToken))
        if (currentUser) {
          await dbHelpers.saveUser({ ...currentUser, isActive: false })
        }
      }
      // Remove authentication token and timestamp from localStorage
      localStorage.removeItem('authToken')
      localStorage.removeItem('tokenTimestamp')
      setUser(null)
    } catch (error) {
      console.error('Error during logout:', error)
      // Still remove the tokens even if there's an error
      localStorage.removeItem('authToken')
      localStorage.removeItem('tokenTimestamp')
      setUser(null)
    }
  }

  const value = {
    user,
    isLoading,
    login,
    signup,
    logout,
    refreshToken,
    isTokenExpiringSoon,
    isAuthenticated: !!user
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext