import React, { useState, useEffect } from 'react'
import { Save, Bell, Shield, Palette, Globe, Download, Clock, RefreshCw } from 'lucide-react'
import DatabaseManager from '../components/DatabaseManager'
import { dbHelpers } from '../services/database'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'

const Settings = () => {
  const { user, refreshToken, isTokenExpiringSoon } = useAuth()
  const { theme, setTheme } = useTheme()
  const [tokenInfo, setTokenInfo] = useState(null)
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      analysis: true,
      updates: false
    },
    preferences: {
      theme: theme || 'light',
      language: 'en',
      autoSave: true,
      defaultAnalysisType: 'image'
    },
    privacy: {
      shareAnalytics: false,
      publicProfile: false,
      dataRetention: '30'
    }
  })

  const [saved, setSaved] = useState(false)

  // Load settings from database
  useEffect(() => {
    const loadSettings = async () => {
      try {
        if (user?.id) {
          const userSettings = await dbHelpers.getSettings(user?.id)
          if (userSettings) {
            setSettings(userSettings)
            // Sync theme with context if it exists in user settings
            if (userSettings.preferences?.theme) {
              setTheme(userSettings.preferences.theme)
            }
          }
        }
      } catch (error) {
        console.error('Error loading settings:', error)
      }
    }

    loadSettings()
  }, [user, setTheme])

  // Sync settings state with theme context
  useEffect(() => {
    setSettings(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: theme
      }
    }))
  }, [theme])

  // Load token information
  useEffect(() => {
    const loadTokenInfo = () => {
      const tokenTimestamp = localStorage.getItem('tokenTimestamp')
      const authToken = localStorage.getItem('authToken')
      
      if (tokenTimestamp && authToken) {
        const timestamp = parseInt(tokenTimestamp)
        const now = Date.now()
        const tokenAge = now - timestamp
        const twentyFourHours = 24 * 60 * 60 * 1000
        const remainingTime = twentyFourHours - tokenAge
        
        setTokenInfo({
          createdAt: new Date(timestamp),
          expiresAt: new Date(timestamp + twentyFourHours),
          remainingTime: Math.max(0, remainingTime),
          isExpiringSoon: isTokenExpiringSoon()
        })
      } else {
        setTokenInfo(null)
      }
    }

    loadTokenInfo()
    // Update token info every minute
    const interval = setInterval(loadTokenInfo, 60000)
    return () => clearInterval(interval)
  }, [user, isTokenExpiringSoon])

  const handleRefreshSession = () => {
    refreshToken()
    // Reload token info after refresh
    setTimeout(() => {
      const tokenTimestamp = localStorage.getItem('tokenTimestamp')
      if (tokenTimestamp) {
        const timestamp = parseInt(tokenTimestamp)
        const now = Date.now()
        const twentyFourHours = 24 * 60 * 60 * 1000
        const remainingTime = twentyFourHours - (now - timestamp)
        
        setTokenInfo({
          createdAt: new Date(timestamp),
          expiresAt: new Date(timestamp + twentyFourHours),
          remainingTime: Math.max(0, remainingTime),
          isExpiringSoon: isTokenExpiringSoon()
        })
      }
    }, 100)
  }

  const formatTimeRemaining = (milliseconds) => {
    if (milliseconds <= 0) return 'Expired'
    
    const hours = Math.floor(milliseconds / (1000 * 60 * 60))
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    } else {
      return `${minutes}m`
    }
  }

  const handleSettingChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }))
    
    // Handle theme changes specifically
    if (category === 'preferences' && setting === 'theme') {
      setTheme(value)
    }
  }

  const handleSave = async () => {
    try {
      // Save settings to database
      await dbHelpers.saveSettings({
        userId: user?.id,
        ...settings,
        updatedAt: new Date().toISOString()
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving settings:', error)
    }
  }

  const exportData = () => {
    const data = {
      settings,
      exportDate: new Date().toISOString(),
      version: '1.0'
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'settings-export.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your account preferences and application settings</p>
      </div>

      {/* Session Management */}
      <div className="settings-section">
        <h2>Session Management</h2>
        <div className="session-info">
          <div className="session-details">
            <p><strong>User:</strong> {user?.email || 'Not logged in'}</p>
            {tokenInfo && (
              <>
                <p><strong>Session Created:</strong> {tokenInfo.createdAt.toLocaleString()}</p>
                <p><strong>Session Expires:</strong> {tokenInfo.expiresAt.toLocaleString()}</p>
                <p className={`session-status ${tokenInfo.isExpiringSoon ? 'expiring' : 'active'}`}>
                  <strong>Time Remaining:</strong> {formatTimeRemaining(tokenInfo.remainingTime)}
                  {tokenInfo.isExpiringSoon && ' (Expiring Soon!)'}
                </p>
              </>
            )}
          </div>
          <button 
            onClick={handleRefreshSession}
            className="refresh-button"
            disabled={!user}
          >
            Refresh Session
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="settings-section">
        <h2>Notifications</h2>
        <div className="setting-group">
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.notifications.email}
                onChange={(e) => handleSettingChange('notifications', 'email', e.target.checked)}
              />
              Email notifications
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.notifications.push}
                onChange={(e) => handleSettingChange('notifications', 'push', e.target.checked)}
              />
              Push notifications
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.notifications.analysis}
                onChange={(e) => handleSettingChange('notifications', 'analysis', e.target.checked)}
              />
              Analysis completion alerts
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.notifications.updates}
                onChange={(e) => handleSettingChange('notifications', 'updates', e.target.checked)}
              />
              Product updates
            </label>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="settings-section">
        <h2>Preferences</h2>
        <div className="setting-group">
          <div className="setting-item">
            <label>
              Theme:
              <select
                value={settings.preferences.theme}
                onChange={(e) => handleSettingChange('preferences', 'theme', e.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </label>
          </div>
          <div className="setting-item">
            <label>
              Language:
              <select
                value={settings.preferences.language}
                onChange={(e) => handleSettingChange('preferences', 'language', e.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Español</option>
                <option value="fr">Français</option>
                <option value="de">Deutsch</option>
              </select>
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.preferences.autoSave}
                onChange={(e) => handleSettingChange('preferences', 'autoSave', e.target.checked)}
              />
              Auto-save work
            </label>
          </div>
          <div className="setting-item">
            <label>
              Default analysis type:
              <select
                value={settings.preferences.defaultAnalysisType}
                onChange={(e) => handleSettingChange('preferences', 'defaultAnalysisType', e.target.value)}
              >
                <option value="image">Image Analysis</option>
                <option value="text">Text Analysis</option>
                <option value="combined">Combined Analysis</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="settings-section">
        <h2>Privacy</h2>
        <div className="setting-group">
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.privacy.shareAnalytics}
                onChange={(e) => handleSettingChange('privacy', 'shareAnalytics', e.target.checked)}
              />
              Share anonymous analytics
            </label>
          </div>
          <div className="setting-item">
            <label>
              <input
                type="checkbox"
                checked={settings.privacy.publicProfile}
                onChange={(e) => handleSettingChange('privacy', 'publicProfile', e.target.checked)}
              />
              Make profile public
            </label>
          </div>
          <div className="setting-item">
            <label>
              Data retention period:
              <select
                value={settings.privacy.dataRetention}
                onChange={(e) => handleSettingChange('privacy', 'dataRetention', e.target.value)}
              >
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="365">1 year</option>
                <option value="forever">Forever</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Database Management */}
      <div className="settings-section">
        <h2>Data Management</h2>
        <div className="setting-group">
          <div className="setting-item">
            <button onClick={exportData} className="export-button">
              Export My Data
            </button>
            <p className="setting-description">
              Download all your data in JSON format
            </p>
          </div>
          <div className="setting-item">
            <button 
              onClick={() => {
                if (window.confirm('Are you sure you want to clear all local data? This action cannot be undone.')) {
                  localStorage.clear()
                  window.location.reload()
                }
              }}
              className="danger-button"
            >
              Clear All Data
            </button>
            <p className="setting-description">
              Remove all locally stored data and reset the application
            </p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="settings-actions">
        <button 
          onClick={handleSave}
          className={`save-button ${saved ? 'saved' : ''}`}
          disabled={!user}
        >
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}

export default Settings