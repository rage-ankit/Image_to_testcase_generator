import React, { useState, useEffect } from 'react'
import { Camera, Save, Edit3, Mail, User, Calendar, MapPin } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { dbHelpers } from '../services/database'

const Profile = () => {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: 'AI enthusiast and test automation specialist',
    location: 'San Francisco, CA',
    website: 'https://example.com',
    joinDate: 'January 2024'
  })
  const [saved, setSaved] = useState(false)

  // Load profile data from database
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const profiles = await dbHelpers.getProfiles()
        const userProfile = profiles.find(p => p.userId === user?.id)
        if (userProfile) {
          setProfileData({
            name: userProfile.name || user?.name || '',
            email: userProfile.email || user?.email || '',
            bio: userProfile.bio || 'AI enthusiast and test automation specialist',
            location: userProfile.location || 'San Francisco, CA',
            website: userProfile.website || 'https://example.com',
            joinDate: userProfile.joinDate || 'January 2024'
          })
        }
      } catch (error) {
        console.error('Error loading profile data:', error)
      }
    }

    if (user?.id) {
      loadProfileData()
    }
  }, [user])

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSave = async () => {
    try {
      // Save profile data to database
      await dbHelpers.saveProfile({
        userId: user?.id,
        ...profileData,
        updatedAt: new Date().toISOString()
      })
      setIsEditing(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      console.error('Error saving profile data:', error)
    }
  }

  const handleCancel = () => {
    setProfileData({
      name: user?.name || '',
      email: user?.email || '',
      bio: 'AI enthusiast and test automation specialist',
      location: 'San Francisco, CA',
      website: 'https://example.com',
      joinDate: 'January 2024'
    })
    setIsEditing(false)
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        // In a real app, you'd upload this to a server
        console.log('Avatar changed:', e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const stats = [
    { label: 'Images Analyzed', value: '24' },
    { label: 'Websites Analyzed', value: '8' },
    { label: 'Test Cases Generated', value: '156' },
    { label: 'Time Saved', value: '32h' }
  ]

  return (
    <div className="profile">
      <div className="profile-header">
        <h1>Profile</h1>
        <p>Manage your account information and preferences</p>
      </div>

      <div className="profile-content">
        {/* Profile Card */}
        <div className="profile-card">
          {/* Avatar Section */}
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${profileData.name}&background=667eea&color=fff`}
                alt={profileData.name}
              />
              <label className="avatar-upload">
                <Camera size={20} />
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleAvatarChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <div className="profile-basic-info">
              <h2>{profileData.name}</h2>
              <p>{profileData.email}</p>
              <span className="join-date">
                <Calendar size={16} />
                Joined {profileData.joinDate}
              </span>
            </div>
          </div>

          {/* Profile Form */}
          <div className="profile-form">
            <div className="form-header">
              <h3>Personal Information</h3>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="btn btn-secondary"
              >
                <Edit3 size={16} />
                {isEditing ? 'Cancel' : 'Edit'}
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={20} />
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    disabled={!isEditing}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" size={20} />
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    disabled={!isEditing}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Location</label>
                <div className="input-wrapper">
                  <MapPin className="input-icon" size={20} />
                  <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    disabled={!isEditing}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Website</label>
                <div className="input-wrapper">
                  <input
                    type="url"
                    value={profileData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    disabled={!isEditing}
                    className="form-input"
                    placeholder="https://"
                  />
                </div>
              </div>

              <div className="form-group form-group-full">
                <label>Bio</label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  disabled={!isEditing}
                  className="form-textarea"
                  rows={3}
                  placeholder="Tell us about yourself..."
                />
              </div>
            </div>

            {isEditing && (
              <div className="form-actions">
                <button 
                  onClick={handleCancel}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  className={`btn btn-primary ${saved ? 'btn-success' : ''}`}
                >
                  <Save size={16} />
                  {saved ? 'Saved!' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Stats Card */}
        <div className="profile-stats">
          <h3>Your Statistics</h3>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <h4>{stat.value}</h4>
                <p>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile