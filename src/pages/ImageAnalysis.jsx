import React, { useState } from 'react'
import ImageUpload from '../components/ImageUpload'
import TestTypeSelector from '../components/TestTypeSelector'
import TestCaseGenerator from '../components/TestCaseGenerator'
import { useAppData } from '../contexts/AppDataContext'
import { dbHelpers } from '../services/database'

const ImageAnalysis = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [selectedTestTypes, setSelectedTestTypes] = useState([])
  const [selectedCaseTypes, setSelectedCaseTypes] = useState([])
  const [testCases, setTestCases] = useState([])
  const { addImageAnalysis } = useAppData()

  const handleImageUpload = (file) => {
    if (file) {
      const imageData = {
        file: file,
        preview: URL.createObjectURL(file)
      }
      setSelectedImage(imageData)
    } else {
      if (selectedImage?.preview) {
        URL.revokeObjectURL(selectedImage.preview)
      }
      setSelectedImage(null)
    }
  }

  const handleTestCasesGenerated = async (newTestCases) => {
    setTestCases(newTestCases)
    
    // Update dashboard stats when test cases are generated
    if (selectedImage && newTestCases && newTestCases.length > 0) {
      addImageAnalysis(selectedImage.file, newTestCases)
      
      // Automatically save to database
      try {
        const parsedTestCases = typeof newTestCases === 'string' ? JSON.parse(newTestCases) : newTestCases
        
        const testCasesData = {
          imageAnalysis: parsedTestCases.imageAnalysis,
          testCases: parsedTestCases.testCases,
          testTypes: selectedTestTypes,
          caseTypes: selectedCaseTypes,
          imageName: selectedImage.file?.name || 'Unknown Image',
          imageSize: selectedImage.file?.size || 0
        }
        
        await dbHelpers.saveTestCases(testCasesData)
        console.log('Test cases automatically saved to database')
      } catch (error) {
        console.error('Error auto-saving test cases:', error)
        // Don't show alert for auto-save failures to avoid interrupting user flow
      }
    }
  }

  return (
    <div className="image-analysis">
      <div className="page-header">
        <h1>Image Analysis</h1>
        <p>Upload an image to generate comprehensive test cases using AI</p>
      </div>

      <div className="page-content">
        <div className="analysis-container">
          <div className="upload-section">
            <ImageUpload 
              onImageUpload={handleImageUpload} 
              uploadedImage={selectedImage} 
            />
          </div>
          
          <div className="configuration-section">
            <TestTypeSelector
              selectedTestTypes={selectedTestTypes}
              selectedCaseTypes={selectedCaseTypes}
              onTestTypesChange={setSelectedTestTypes}
              onCaseTypesChange={setSelectedCaseTypes}
            />
          </div>
          
          <div className="generation-section">
            <TestCaseGenerator
              image={selectedImage?.file}
              testTypes={selectedTestTypes}
              caseTypes={selectedCaseTypes}
              onTestCasesGenerated={handleTestCasesGenerated}
              showResultsOnly={false}
            />
          </div>
        </div>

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

export default ImageAnalysis