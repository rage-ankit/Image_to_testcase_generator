import React, { createContext, useContext, useState, useEffect } from 'react'
import db, { dbHelpers } from '../services/database'

const AppDataContext = createContext()

export const useAppData = () => {
  const context = useContext(AppDataContext)
  if (!context) {
    throw new Error('useAppData must be used within an AppDataProvider')
  }
  return context
}

export const AppDataProvider = ({ children }) => {
  const [stats, setStats] = useState({
    imagesAnalyzed: 0,
    websitesAnalyzed: 0,
    testCasesGenerated: 0,
    timeSaved: 0
  })
  
  const [recentActivity, setRecentActivity] = useState([])
  const [analysisHistory, setAnalysisHistory] = useState([])

  // Load data from database on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        await db.init()
        
        // Load stats
        const statsData = await dbHelpers.getStats()
        setStats(statsData)
        
        // Load recent activity
        const activityData = await dbHelpers.getRecentActivity()
        setRecentActivity(activityData)
        
        // Load analysis history
        const historyData = await dbHelpers.getAnalyses()
        setAnalysisHistory(historyData)
      } catch (error) {
        console.error('Failed to load data from database:', error)
      }
    }
    
    loadData()
  }, [])

  // Auto-save is handled by the database service
  // No need for manual localStorage saves

  const addImageAnalysis = async (imageData, testCases) => {
    try {
      const analysis = {
        analysisType: 'image',
        title: imageData.name || 'Image Analysis',
        status: 'completed',
        testCasesCount: testCases?.length || 0,
        imagePreview: imageData.preview,
        testCases: testCases || []
      }

      // Save analysis to database
      await dbHelpers.saveAnalysis(analysis)

      // Update stats
      const currentStats = await dbHelpers.getStats()
      const newStats = {
        ...currentStats,
        imagesAnalyzed: currentStats.imagesAnalyzed + 1,
        testCasesGenerated: currentStats.testCasesGenerated + (testCases?.length || 0),
        timeSaved: currentStats.timeSaved + 2 // Assume 2 hours saved per analysis
      }
      await dbHelpers.updateStats(newStats)

      // Refresh local state
      setStats(newStats)
      const updatedActivity = await dbHelpers.getRecentActivity()
      setRecentActivity(updatedActivity)
      const updatedHistory = await dbHelpers.getAnalyses()
      setAnalysisHistory(updatedHistory)
    } catch (error) {
      console.error('Failed to save image analysis:', error)
    }
  }

  const addWebsiteAnalysis = async (url, testCases) => {
    try {
      const analysis = {
        analysisType: 'website',
        title: new URL(url).hostname,
        status: 'completed',
        testCasesCount: testCases?.length || 0,
        url: url,
        testCases: testCases || []
      }

      // Save analysis to database
      await dbHelpers.saveAnalysis(analysis)

      // Update stats
      const currentStats = await dbHelpers.getStats()
      const newStats = {
        ...currentStats,
        websitesAnalyzed: currentStats.websitesAnalyzed + 1,
        testCasesGenerated: currentStats.testCasesGenerated + (testCases?.length || 0),
        timeSaved: currentStats.timeSaved + 3 // Assume 3 hours saved per website analysis
      }
      await dbHelpers.updateStats(newStats)

      // Refresh local state
      setStats(newStats)
      const updatedActivity = await dbHelpers.getRecentActivity()
      setRecentActivity(updatedActivity)
      const updatedHistory = await dbHelpers.getAnalyses()
      setAnalysisHistory(updatedHistory)
    } catch (error) {
      console.error('Failed to save website analysis:', error)
    }
  }

  // Get the latest test case for dashboard display
  const getLatestTestCase = () => {
    if (analysisHistory.length === 0) return null
    
    // Sort by creation date and get the most recent
    const sortedHistory = [...analysisHistory].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    )
    
    return sortedHistory[0]
  }

  const value = {
    stats,
    recentActivity,
    analysisHistory,
    addImageAnalysis,
    addWebsiteAnalysis,
    getLatestTestCase
  }

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  )
}

export default AppDataContext