/**
 * Enhanced LocalStorage Database Service
 * Provides structured data management with localStorage
 */

class SimpleDatabase {
  constructor() {
    this.collections = new Map()
    this.isInitialized = false
    this.dbName = 'testcaseapp'
  }

  /**
   * Initialize the database
   */
  async init() {
    if (this.isInitialized) return

    try {
      // Create collections if they don't exist
      const collections = ['users', 'testCases', 'analyses', 'settings', 'stats', 'profiles']
      for (const collectionName of collections) {
        this.getCollection(collectionName)
      }

      // Try to migrate from legacy localStorage if this is first time
      await this.migrateFromLegacyStorage()

      this.isInitialized = true
      console.log('Database initialized successfully')
    } catch (error) {
      console.error('Failed to initialize database:', error)
      throw error
    }
  }

  /**
   * Get a collection
   */
  getCollection(name) {
    if (!this.collections.has(name)) {
      // Load from localStorage or create empty collection
      const storageKey = `${this.dbName}_${name}`
      const stored = localStorage.getItem(storageKey)
      const data = stored ? JSON.parse(stored) : []
      this.collections.set(name, data)
    }
    return this.collections.get(name)
  }

  /**
   * Save collection to localStorage
   */
  saveCollection(name) {
    const storageKey = `${this.dbName}_${name}`
    const data = this.collections.get(name) || []
    localStorage.setItem(storageKey, JSON.stringify(data))
  }

  /**
   * Insert a document into a collection
   */
  async insert(collectionName, document) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    
    const doc = {
      ...document,
      id: document.id || this.generateId(),
      createdAt: document.createdAt || new Date(),
      updatedAt: new Date()
    }
    
    collection.push(doc)
    this.saveCollection(collectionName)
    return doc
  }

  /**
   * Find documents in a collection
   */
  async find(collectionName, query = {}) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    
    if (Object.keys(query).length === 0) {
      return [...collection]
    }
    
    return collection.filter(doc => {
      return Object.entries(query).every(([key, value]) => {
        return doc[key] === value
      })
    })
  }

  /**
   * Find a document by ID
   */
  async findById(collectionName, id) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    return collection.find(doc => doc.id === id) || null
  }

  /**
   * Update a document
   */
  async update(collectionName, id, updates) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    
    const docIndex = collection.findIndex(doc => doc.id === id)
    if (docIndex === -1) {
      throw new Error(`Document with id ${id} not found`)
    }
    
    const updatedDoc = {
      ...collection[docIndex],
      ...updates,
      updatedAt: new Date()
    }
    
    collection[docIndex] = updatedDoc
    this.saveCollection(collectionName)
    return updatedDoc
  }

  /**
   * Delete a document
   */
  async delete(collectionName, id) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    
    const docIndex = collection.findIndex(doc => doc.id === id)
    if (docIndex === -1) {
      throw new Error(`Document with id ${id} not found`)
    }
    
    collection.splice(docIndex, 1)
    this.saveCollection(collectionName)
    return true
  }

  /**
   * Count documents in a collection
   */
  async count(collectionName, query = {}) {
    this.ensureInitialized()
    const collection = this.getCollection(collectionName)
    
    if (Object.keys(query).length === 0) {
      return collection.length
    }
    
    return collection.filter(doc => {
      return Object.entries(query).every(([key, value]) => {
        return doc[key] === value
      })
    }).length
  }

  /**
   * Get all collection names
   */
  async getCollections() {
    this.ensureInitialized()
    return Array.from(this.collections.keys())
  }

  /**
   * Export all data
   */
  async export() {
    this.ensureInitialized()
    const collections = await this.getCollections()
    const exportData = {
      version: '2.0.0',
      exportDate: new Date().toISOString(),
      collections: {}
    }

    for (const collectionName of collections) {
      const docs = await this.find(collectionName)
      exportData.collections[collectionName] = docs
    }

    return exportData
  }

  /**
   * Import data
   */
  async import(data) {
    this.ensureInitialized()
    
    if (!data.collections) {
      throw new Error('Invalid import data format')
    }

    for (const [collectionName, documents] of Object.entries(data.collections)) {
      // Clear existing data
      this.collections.set(collectionName, [])
      
      // Insert new data
      if (documents && documents.length > 0) {
        const docsToInsert = documents.map(doc => ({
          ...doc,
          id: doc.id || this.generateId(),
          createdAt: doc.createdAt || new Date(),
          updatedAt: new Date()
        }))
        
        this.collections.set(collectionName, docsToInsert)
        this.saveCollection(collectionName)
      }
    }
    
    return true
  }

  /**
   * Clear all data
   */
  async clear() {
    this.ensureInitialized()
    const collections = await this.getCollections()
    
    for (const collectionName of collections) {
      this.collections.set(collectionName, [])
      this.saveCollection(collectionName)
    }
  }

  /**
   * Ensure database is initialized
   */
  ensureInitialized() {
    if (!this.isInitialized) {
      throw new Error('Database not initialized. Call init() first.')
    }
  }

  /**
   * Generate a unique ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  /**
   * Migrate data from legacy localStorage format to structured collections
   */
  async migrateFromLegacyStorage() {
    try {
      // Check if we've already migrated
      const migrationFlag = localStorage.getItem('structured_migration_completed')
      if (migrationFlag) {
        return
      }

      // Initialize database first, then ensure it's ready
      await this.init()
      this.ensureInitialized()

      console.log('Starting migration from legacy localStorage format...')

      // Migrate user data
      const userData = localStorage.getItem('currentUser')
      if (userData) {
        const user = JSON.parse(userData)
        await this.insert('users', {
          id: user.id || this.generateId(),
          ...user
        })
      }

      // Migrate app stats
      const appStats = localStorage.getItem('appStats')
      if (appStats) {
        const stats = JSON.parse(appStats)
        await this.insert('stats', {
          id: 'app_stats',
          ...stats
        })
      }

      // Migrate analysis history
      const analysisHistory = localStorage.getItem('analysisHistory')
      if (analysisHistory) {
        const history = JSON.parse(analysisHistory)
        if (Array.isArray(history)) {
          for (const analysis of history) {
            await this.insert('analyses', {
              id: analysis.id || this.generateId(),
              ...analysis
            })
          }
        }
      }

      // Migrate recent activity
      const recentActivity = localStorage.getItem('recentActivity')
      if (recentActivity) {
        const activity = JSON.parse(recentActivity)
        if (Array.isArray(activity)) {
          for (const item of activity) {
            await this.insert('analyses', {
              id: item.id || this.generateId(),
              type: 'activity',
              ...item
            })
          }
        }
      }

      // Migrate user settings
      const userSettings = localStorage.getItem('userSettings')
      if (userSettings) {
        const settings = JSON.parse(userSettings)
        await this.insert('settings', {
          id: 'user_settings',
          type: 'user',
          ...settings
        })
      }

      // Migrate user profile
      const userProfile = localStorage.getItem('userProfile')
      if (userProfile) {
        const profile = JSON.parse(userProfile)
        await this.insert('profiles', {
          id: profile.id || this.generateId(),
          ...profile
        })
      }

      // Mark migration as completed
      localStorage.setItem('structured_migration_completed', 'true')
      console.log('Migration from legacy localStorage format completed successfully')
    } catch (error) {
      console.error('Migration failed:', error)
      // Don't throw error to prevent app from breaking
    }
  }
}

// Create database instance
const db = new SimpleDatabase()

export default db

// Helper functions for common operations
export const dbHelpers = {
  // User operations
  async getUser(userId) {
    // Convert userId to number if it's a string (for compatibility with localStorage)
    const numericUserId = typeof userId === 'string' ? parseInt(userId, 10) : userId
    const users = await db.find('users', { id: numericUserId })
    return users[0] || null
  },

  async saveUser(userData) {
    if (userData.id) {
      // Try to update first, if document doesn't exist, insert it
      try {
        return await db.update('users', userData.id, userData)
      } catch (error) {
        if (error.message.includes('not found')) {
          return await db.insert('users', userData)
        }
        throw error
      }
    } else {
      return await db.insert('users', userData)
    }
  },

  // Stats operations
  async getStats() {
    const stats = await db.find('stats', { id: 'app_stats' })
    return stats[0] || {
      totalAnalyses: 0,
      totalTestCases: 0,
      totalUsers: 0,
      lastUpdated: new Date()
    }
  },

  async updateStats(newStats) {
    const existing = await this.getStats()
    const updated = { ...existing, ...newStats, lastUpdated: new Date() }
    return await db.update('stats', 'app_stats', updated)
  },

  // Analysis operations
  async saveAnalysis(analysisData) {
    return await db.insert('analyses', analysisData)
  },

  async getAnalyses(limit = 50) {
    const analyses = await db.find('analyses')
    return analyses.slice(0, limit)
  },

  async getRecentActivity(limit = 10) {
    const activities = await db.find('analyses', { type: 'activity' })
    return activities
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit)
  },

  // Settings operations
  async getSettings(userId) {
    const settings = await db.find('settings', { userId: userId })
    return settings[0] || {
      theme: 'light',
      notifications: true,
      autoSave: true
    }
  },

  async saveSettings(settingsData, userId) {
    const existing = await this.getSettings(userId)
    if (existing.id) {
      return await db.update('settings', existing.id, { ...settingsData, userId })
    } else {
      return await db.insert('settings', { ...settingsData, userId })
    }
  },

  // Profile operations
  async saveProfile(profileData) {
    if (profileData.id) {
      return await db.update('profiles', profileData.id, profileData)
    } else {
      return await db.insert('profiles', profileData)
    }
  },

  async getProfiles() {
    return await db.find('profiles')
  },

  // Test Cases operations
  async saveTestCases(testCasesData) {
    const testCaseRecord = {
      id: db.generateId(),
      imageAnalysis: testCasesData.imageAnalysis,
      testCases: testCasesData.testCases,
      testTypes: testCasesData.testTypes,
      caseTypes: testCasesData.caseTypes,
      imageName: testCasesData.imageName,
      imageSize: testCasesData.imageSize,
      totalCases: testCasesData.testCases ? testCasesData.testCases.length : 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const saved = await db.insert('testCases', testCaseRecord)
    
    // Update stats
    const currentStats = await this.getStats()
    await this.updateStats({
      totalTestCases: currentStats.totalTestCases + testCaseRecord.totalCases,
      totalAnalyses: currentStats.totalAnalyses + 1
    })
    
    return saved
  },

  async getTestCases(limit = 50) {
    const testCases = await db.find('testCases')
    return testCases
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit)
  },

  async getTestCaseById(id) {
    return await db.findById('testCases', id)
  },

  async deleteTestCase(id) {
    const testCase = await db.findById('testCases', id)
    if (testCase) {
      await db.delete('testCases', id)
      
      // Update stats
      const currentStats = await this.getStats()
      await this.updateStats({
        totalTestCases: Math.max(0, currentStats.totalTestCases - testCase.totalCases),
        totalAnalyses: Math.max(0, currentStats.totalAnalyses - 1)
      })
    }
    return testCase
  },

  async searchTestCases(query) {
    const allTestCases = await db.find('testCases')
    const searchTerm = query.toLowerCase()
    
    return allTestCases.filter(record => {
      return (
        record.imageName?.toLowerCase().includes(searchTerm) ||
        record.imageAnalysis?.toLowerCase().includes(searchTerm) ||
        record.testTypes?.some(type => type.toLowerCase().includes(searchTerm)) ||
        record.caseTypes?.some(type => type.toLowerCase().includes(searchTerm)) ||
        record.testCases?.some(testCase => 
          testCase.title?.toLowerCase().includes(searchTerm) ||
          testCase.type?.toLowerCase().includes(searchTerm) ||
          testCase.caseType?.toLowerCase().includes(searchTerm)
        )
      )
    })
  },

  // Utility functions
  formatTime(timestamp) {
    return new Date(timestamp).toLocaleString()
  }
}