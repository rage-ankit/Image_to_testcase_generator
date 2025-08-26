import React, { useState, useEffect } from 'react'
import { Copy, Download, FileText, Loader2, ChevronDown, ChevronRight, Zap, FileSpreadsheet, Save } from 'lucide-react'
import * as XLSX from 'xlsx'
import anthropicService from '../services/anthropicService'
import { dbHelpers } from '../services/database'

const TestCaseGenerator = ({ image, testTypes, caseTypes, onTestCasesGenerated, showResultsOnly, generatedTestCases }) => {
  const [testCases, setTestCases] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [expandedRows, setExpandedRows] = useState(new Set())
  const [parsedData, setParsedData] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Parse test cases when they change
  useEffect(() => {
    const casesToParse = generatedTestCases || testCases
    if (casesToParse && typeof casesToParse === 'string' && casesToParse.trim() !== '') {
      try {
        const parsed = JSON.parse(casesToParse)
        setParsedData(parsed)
      } catch (error) {
        console.error('Error parsing test cases:', error)
        console.log('Raw test cases data:', casesToParse)
        setParsedData(null)
      }
    } else {
      setParsedData(null)
    }
  }, [testCases, generatedTestCases])

  const handleGenerateTestCases = async () => {
    if (!image || testTypes.length === 0 || caseTypes.length === 0) {
      alert('Please upload an image and select test types and case types')
      return
    }

    setIsGenerating(true)
    try {
      const result = await anthropicService.generateTestCases(
        image,
        testTypes,
        caseTypes
      )
      setTestCases(result)
      if (onTestCasesGenerated) {
        onTestCasesGenerated(result)
      }
    } catch (error) {
      console.error('Error generating test cases:', error)
      alert(`Error generating test cases: ${error.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  const toggleRow = (id) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedRows(newExpanded)
  }

  const handleCopy = async () => {
    if (testCases) {
      try {
        await navigator.clipboard.writeText(testCases)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (err) {
        console.error('Failed to copy text: ', err)
      }
    }
  }

  const handleDownloadCSV = () => {
    if (!parsedData || !parsedData.testCases || parsedData.testCases.length === 0) return

    const csvContent = [
      ['ID', 'Title', 'Type', 'Case Type', 'Priority', 'Preconditions', 'Steps', 'Expected Result'],
      ...parsedData.testCases.map(testCase => [
        testCase.id,
        testCase.title,
        testCase.type,
        testCase.caseType,
        testCase.priority,
        testCase.preconditions,
        Array.isArray(testCase.steps) ? testCase.steps.join('; ') : testCase.steps,
        testCase.expectedResult
      ])
    ]

    const csvString = csvContent.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n')

    const blob = new Blob([csvString], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'test-cases.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDownloadXLSX = () => {
    if (!parsedData || !parsedData.testCases || parsedData.testCases.length === 0) return

    const worksheetData = [
      ['ID', 'Title', 'Type', 'Case Type', 'Priority', 'Preconditions', 'Steps', 'Expected Result'],
      ...parsedData.testCases.map(testCase => [
        testCase.id,
        testCase.title,
        testCase.type,
        testCase.caseType,
        testCase.priority,
        testCase.preconditions,
        Array.isArray(testCase.steps) ? testCase.steps.join('\n') : testCase.steps,
        testCase.expectedResult
      ])
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
    
    // Set column widths
    const colWidths = [
      { wch: 8 },   // ID
      { wch: 30 },  // Title
      { wch: 15 },  // Type
      { wch: 15 },  // Case Type
      { wch: 10 },  // Priority
      { wch: 40 },  // Preconditions
      { wch: 50 },  // Steps
      { wch: 40 }   // Expected Result
    ]
    worksheet['!cols'] = colWidths

    // Style the header row
    const headerStyle = {
      font: { bold: true },
      fill: { fgColor: { rgb: "366092" } },
      alignment: { horizontal: 'center' }
    }

    // Apply header styling
    for (let col = 0; col < 8; col++) {
      const cellRef = XLSX.utils.encode_cell({ r: 0, c: col })
      if (!worksheet[cellRef]) worksheet[cellRef] = {}
      worksheet[cellRef].s = headerStyle
    }

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases')
    XLSX.writeFile(workbook, 'test-cases.xlsx')
  }

  const handleSaveToDatabase = async () => {
    if (!parsedData || !parsedData.testCases || parsedData.testCases.length === 0) {
      alert('No test cases to save')
      return
    }

    setIsSaving(true)
    try {
      const testCasesData = {
        imageAnalysis: parsedData.imageAnalysis,
        testCases: parsedData.testCases,
        testTypes: testTypes,
        caseTypes: caseTypes,
        imageName: image?.name || 'Unknown Image',
        imageSize: image?.size || 0
      }

      await dbHelpers.saveTestCases(testCasesData)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving test cases:', error)
      alert(`Error saving test cases: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  // If showResultsOnly is true, only show the results
  if (showResultsOnly) {
    const displayData = generatedTestCases ? parsedData : null
    
    if (!displayData) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No test cases to display.</p>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">
            Test Cases ({displayData?.testCases?.length || 0} cases)
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={handleSaveToDatabase}
              disabled={isSaving}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saved ? 'Saved!' : isSaving ? 'Saving...' : 'Save to DB'}</span>
            </button>
            <button
              onClick={handleCopy}
              className="btn-secondary flex items-center space-x-2"
            >
              <Copy className="w-4 h-4" />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownloadCSV}
              className="btn-secondary flex items-center space-x-2"
            >
              <FileText className="w-4 h-4" />
              <span>Download CSV</span>
            </button>
            <button
              onClick={handleDownloadXLSX}
              className="btn-secondary flex items-center space-x-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download XLSX</span>
            </button>
          </div>
        </div>

        {displayData?.imageAnalysis && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-blue-900 mb-2">Image Analysis</h4>
            <p className="text-blue-800">{displayData.imageAnalysis}</p>
          </div>
        )}

        {displayData?.testCases && displayData.testCases.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="test-cases-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Case Type</th>
                  <th>Priority</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {displayData.testCases.map((testCase) => (
                  <React.Fragment key={testCase.id}>
                    <tr>
                      <td className="font-mono text-sm">{testCase.id}</td>
                      <td className="font-medium">{testCase.title}</td>
                      <td>
                        <span className={`badge badge-${testCase.type}`}>
                          {testCase.type}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${testCase.caseType}`}>
                          {testCase.caseType}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${testCase.priority.toLowerCase()}`}>
                          {testCase.priority}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleRow(testCase.id)}
                          className="btn-secondary text-sm flex items-center space-x-1"
                        >
                          {expandedRows.has(testCase.id) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                    {expandedRows.has(testCase.id) && (
                      <tr>
                        <td colSpan="6" className="bg-gray-50">
                          <div className="p-4 space-y-4">
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-2">Preconditions</h5>
                              <p className="text-gray-700">{testCase.preconditions}</p>
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-2">Test Steps</h5>
                              <ol className="list-decimal list-inside space-y-1 text-gray-700">
                                {testCase.steps.map((step, index) => (
                                  <li key={index}>{step}</li>
                                ))}
                              </ol>
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-900 mb-2">Expected Result</h5>
                              <p className="text-gray-700">{testCase.expectedResult}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No test cases found in the generated content.</p>
          </div>
        )}
      </div>
    )
  }

  // Generation mode - show the generate button
  return (
    <div className="text-center">
      <button
        onClick={handleGenerateTestCases}
        disabled={isGenerating || !image || testTypes.length === 0 || caseTypes.length === 0}
        className="btn btn-generate disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 mx-auto"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Generating Test Cases...</span>
          </>
        ) : (
          <>
            <Zap className="w-5 h-5" />
            <span>Generate Test Cases</span>
          </>
        )}
      </button>
      
      {!image && (
        <p className="text-sm text-gray-500 mt-2">Please upload an image first</p>
      )}
      {image && (testTypes.length === 0 || caseTypes.length === 0) && (
        <p className="text-sm text-gray-500 mt-2">Please select test types and case types</p>
      )}
    </div>
  )
}

export default TestCaseGenerator