import React, { useState } from 'react'
import UrlInput from '../components/UrlInput'
import TestCaseGenerator from '../components/TestCaseGenerator'
import { websiteAnalysisService } from '../services/websiteAnalysisService'
import { useAppData } from '../contexts/AppDataContext'

const WebsiteAnalysis = () => {
  const [testCases, setTestCases] = useState([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState('')
  const [currentUrl, setCurrentUrl] = useState('')
  const [additionalPrompt, setAdditionalPrompt] = useState('')
  const { addWebsiteAnalysis } = useAppData()

  const handleUrlAnalysis = async (url) => {
    setIsAnalyzing(true)
    setAnalysisError('')
    setTestCases([])
    setCurrentUrl(url)
    
    try {
      const result = await websiteAnalysisService.analyzeWebsite(url, additionalPrompt)
      console.log('Website analysis result:', result)
      
      if (result.success) {
        console.log('Test cases received:', result.data.testCases)
        setTestCases(result.data.testCases)
        
        // Update dashboard stats when test cases are generated
        if (result.data.testCases && result.data.testCases.length > 0) {
          addWebsiteAnalysis(url, result.data.testCases)
        }
      } else {
        setAnalysisError(result.error)
      }
    } catch (error) {
      setAnalysisError('Failed to analyze website. Please try again.')
      console.error('Website analysis error:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="website-analysis">
      <div className="page-header">
        <h1>Website Analysis</h1>
        <p>Enter a website URL to generate comprehensive test cases using AI</p>
      </div>

      <div className="page-content">
        <div className="main-card">
          <UrlInput 
            onUrlSubmit={handleUrlAnalysis}
            isLoading={isAnalyzing}
          />
          
          {/* Additional Prompt Input */}
          <div className="additional-prompt-section">
            <label htmlFor="additionalPrompt" className="form-label">
              Additional Requirements for This Website (Optional)
            </label>
            <textarea
              id="additionalPrompt"
              className="form-textarea"
              placeholder="Enter specific testing requirements for the website URL above..."
              value={additionalPrompt}
              onChange={(e) => setAdditionalPrompt(e.target.value)}
              rows={3}
              disabled={isAnalyzing}
            />
            <p className="form-help-text">
              These requirements will be applied specifically to the website URL entered above. Example: "Focus on e-commerce checkout flow", "Test accessibility for screen readers", "Verify mobile payment integration"
            </p>
          </div>
          
          {/* Test Button for Development */}
          <div className="test-actions">
            <button 
              onClick={() => {
                console.log('Testing with Amazon.in...');
                handleUrlAnalysis('https://www.amazon.in/');
              }}
              disabled={isAnalyzing}
              className="btn btn-secondary"
              style={{marginTop: '10px'}}
            >
              Test with Amazon.in
            </button>
          </div>
        </div>

        {analysisError && (
          <div className="error-banner">
            <p>{analysisError}</p>
          </div>
        )}

        {testCases && testCases.length > 0 && (
          <div className="results-section">
            <TestCaseGenerator 
              generatedTestCases={testCases}
              showResultsOnly={true}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default WebsiteAnalysis