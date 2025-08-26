import React, { useState, useEffect } from 'react'
import { Clock, FileText, Eye, Trash2, Search, Calendar, Image as ImageIcon, Filter, ChevronLeft, ChevronRight, Download, MoreVertical, Copy, X } from 'lucide-react'
import { dbHelpers } from '../services/database'
import TestCaseGenerator from '../components/TestCaseGenerator'

const History = () => {
  const [testCaseHistory, setTestCaseHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [showDetails, setShowDetails] = useState(false)
  const [selectedRecords, setSelectedRecords] = useState(new Set())
  const [showBulkActions, setShowBulkActions] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredHistory, setFilteredHistory] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [recordsPerPage] = useState(10)
  const [filterType, setFilterType] = useState('all')
  const [dateFilter, setDateFilter] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    loadTestCaseHistory()
  }, [])

  useEffect(() => {
    let filtered = testCaseHistory

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.imageName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.testTypes?.some(type => type.toLowerCase().includes(searchTerm.toLowerCase())) ||
        record.caseTypes?.some(type => type.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Apply test type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(record => 
        record.testTypes?.includes(filterType)
      )
    }

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date()
      let filterDate = new Date()
      
      switch (dateFilter) {
        case 'week':
          filterDate.setDate(now.getDate() - 7)
          break
        case 'month':
          filterDate.setMonth(now.getMonth() - 1)
          break
        case 'quarter':
          filterDate.setMonth(now.getMonth() - 3)
          break
        default:
          filterDate = null
      }
      
      if (filterDate) {
        filtered = filtered.filter(record => 
          new Date(record.createdAt) >= filterDate
        )
      }
    }

    setFilteredHistory(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }, [testCaseHistory, searchTerm, filterType, dateFilter])

  // Pagination logic
  const indexOfLastRecord = currentPage * recordsPerPage
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage
  const currentRecords = filteredHistory.slice(indexOfFirstRecord, indexOfLastRecord)
  const totalPages = Math.ceil(filteredHistory.length / recordsPerPage)

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
  }

  const loadTestCaseHistory = async () => {
    try {
      setLoading(true)
      const history = await dbHelpers.getTestCases(50) // Increased to 50 for pagination
      setTestCaseHistory(history)
      setFilteredHistory(history)
    } catch (error) {
      console.error('Error loading test case history:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = (testCase) => {
    setSelectedRecord(testCase)
    setShowDetails(true)
  }

  const handleExportTestCase = (testCase) => {
    const exportData = {
      id: testCase.id,
      imageName: testCase.imageName,
      testTypes: testCase.testTypes,
      caseTypes: testCase.caseTypes,
      testCases: testCase.testCases,
      imageAnalysis: testCase.imageAnalysis,
      createdAt: testCase.createdAt
    }
    
    const dataStr = JSON.stringify(exportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `test-case-${testCase.id}-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      alert('Copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy: ', err)
    }
  }

  const handleSelectRecord = (recordId) => {
    const newSelected = new Set(selectedRecords)
    if (newSelected.has(recordId)) {
      newSelected.delete(recordId)
    } else {
      newSelected.add(recordId)
    }
    setSelectedRecords(newSelected)
    setShowBulkActions(newSelected.size > 0)
  }

  const handleSelectAll = () => {
    if (selectedRecords.size === currentRecords.length) {
      setSelectedRecords(new Set())
      setShowBulkActions(false)
    } else {
      const allIds = new Set(currentRecords.map(record => record.id))
      setSelectedRecords(allIds)
      setShowBulkActions(true)
    }
  }

  const handleBulkDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${selectedRecords.size} selected records?`)) {
      try {
        for (const recordId of selectedRecords) {
          await dbHelpers.deleteTestCase(recordId)
        }
        setSelectedRecords(new Set())
        setShowBulkActions(false)
        loadTestCaseHistory()
      } catch (error) {
        console.error('Error deleting records:', error)
        alert('Error deleting some records. Please try again.')
      }
    }
  }

  const handleBulkExport = () => {
    const selectedData = testCaseHistory.filter(record => selectedRecords.has(record.id))
    const exportData = {
      exportDate: new Date().toISOString(),
      totalRecords: selectedData.length,
      records: selectedData.map(record => ({
        id: record.id,
        imageName: record.imageName,
        testTypes: record.testTypes,
        caseTypes: record.caseTypes,
        testCases: record.testCases,
        imageAnalysis: record.imageAnalysis,
        createdAt: record.createdAt
      }))
    }
    
    const dataStr = JSON.stringify(exportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `bulk-export-${selectedRecords.size}-records-${new Date().toISOString().split('T')[0]}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleDeleteRecord = async (recordId) => {
    if (window.confirm('Are you sure you want to delete this test case record?')) {
      try {
        await dbHelpers.deleteTestCase(recordId)
        loadTestCaseHistory()
      } catch (error) {
        console.error('Error deleting record:', error)
        alert('Error deleting record. Please try again.')
      }
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getTestTypeColor = (type) => {
    const colors = {
      'functional': 'bg-blue-100 text-blue-800',
      'performance': 'bg-green-100 text-green-800',
      'security': 'bg-red-100 text-red-800',
      'usability': 'bg-purple-100 text-purple-800',
      'compatibility': 'bg-yellow-100 text-yellow-800',
      'accessibility': 'bg-indigo-100 text-indigo-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  const getCaseTypeColor = (type) => {
    const colors = {
      'positive': 'bg-emerald-100 text-emerald-800',
      'negative': 'bg-rose-100 text-rose-800',
      'edge': 'bg-amber-100 text-amber-800',
      'boundary': 'bg-cyan-100 text-cyan-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  if (showDetails && selectedRecord) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100">
            <div className="flex items-center justify-between p-8 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                    Test Case Details
                  </h1>
                  <p className="text-gray-600 font-medium">Viewing details for: {selectedRecord.imageName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleExportTestCase(selectedRecord)}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Download className="h-5 w-5" />
                  <span className="font-medium">Export</span>
                </button>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(selectedRecord.testCases, null, 2))}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Copy className="h-5 w-5" />
                  <span className="font-medium">Copy</span>
                </button>
                <button
                  onClick={() => setShowDetails(false)}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <X className="h-5 w-5" />
                  <span className="font-medium">Back</span>
                </button>
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center text-lg">
                    <ImageIcon className="h-6 w-6 mr-3 text-blue-600" />
                    Image Information
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-1">Name:</span>
                      <p className="text-gray-900 font-medium">{selectedRecord.imageName}</p>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-1">Size:</span>
                      <p className="text-gray-900 font-medium">{formatFileSize(selectedRecord.imageSize)}</p>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-1">Created:</span>
                      <p className="text-gray-900 font-medium">{formatDate(selectedRecord.createdAt)}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-100">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center text-lg">
                    <FileText className="h-6 w-6 mr-3 text-purple-600" />
                    Test Configuration
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-2">Test Types:</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedRecord.testTypes?.map((type, index) => (
                          <span key={index} className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getTestTypeColor(type)}`}>
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-2">Case Types:</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedRecord.caseTypes?.map((type, index) => (
                          <span key={index} className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCaseTypeColor(type)}`}>
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100">
                  <h3 className="font-bold text-gray-900 mb-4 flex items-center text-lg">
                    <Clock className="h-6 w-6 mr-3 text-green-600" />
                    Statistics
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-1">Total Cases:</span>
                      <p className="text-2xl font-bold text-green-600">{selectedRecord.totalCases}</p>
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-gray-700 block mb-1">Record ID:</span>
                      <p className="text-sm text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">#{selectedRecord.id}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border-2 border-gray-100 rounded-2xl overflow-hidden shadow-lg">
                <TestCaseGenerator 
                  generatedTestCases={JSON.stringify({
                    imageAnalysis: selectedRecord.imageAnalysis,
                    testCases: selectedRecord.testCases
                  })}
                  showResultsOnly={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Modern Header with Gradient */}
        <div className="relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-5"></div>
          <div className="relative px-8 py-12">
            <div className="text-center space-y-6">
              <div className="flex items-center justify-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                    Test Case History
                  </h1>
                  <p className="text-lg text-gray-600 mt-2 font-medium">
                    Manage and review your generated test cases with advanced tools
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Display Box */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center justify-center gap-16">
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {filteredHistory.length}
              </div>
              <div className="text-lg text-gray-600 font-medium">Total Records</div>
            </div>
            <div className="h-16 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
            <div className="text-center">
              <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
                {testCaseHistory.reduce((sum, record) => sum + (record.totalCases || 0), 0)}
              </div>
              <div className="text-lg text-gray-600 font-medium">Test Cases</div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="space-y-8">

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-xl text-gray-600 font-medium">Loading your test case history...</p>
              </div>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="relative overflow-hidden bg-white rounded-3xl shadow-2xl border border-gray-100 py-20 px-8">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-50"></div>
              <div className="absolute inset-0">
                <div className="absolute top-10 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
                <div className="absolute top-32 right-16 w-16 h-16 bg-purple-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
                <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-pink-200 rounded-full opacity-20 animate-pulse delay-2000"></div>
              </div>
              
              <div className="relative text-center max-w-2xl mx-auto">
                {searchTerm || filterType !== 'all' || dateFilter !== 'all' ? (
                  // Filtered Empty State
                  <>
                    <div className="mx-auto w-32 h-32 bg-gradient-to-br from-orange-100 to-red-100 rounded-3xl flex items-center justify-center mb-8 shadow-lg">
                      <Search className="w-16 h-16 text-orange-500" />
                    </div>
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
                      No matches found
                    </h3>
                    <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                      We couldn't find any test cases matching your current filters.
                      <br />Try adjusting your search criteria or clearing the filters.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button
                        onClick={() => {
                          setSearchTerm('')
                          setFilterType('all')
                          setDateFilter('all')
                          setShowFilters(false)
                        }}
                        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
                      >
                        <X className="w-5 h-5 mr-2" />
                        Clear All Filters
                      </button>
                      <button
                        onClick={() => window.location.href = '/'}
                        className="inline-flex items-center px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
                      >
                        <ImageIcon className="w-5 h-5 mr-2" />
                        Generate New Cases
                      </button>
                    </div>
                  </>
                ) : (
                  // Complete Empty State
                  <>
                    <div className="mx-auto w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mb-8 shadow-lg">
                      <FileText className="w-16 h-16 text-blue-500" />
                    </div>
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
                      No test cases yet
                    </h3>
                    <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                      Your test case history is empty. Start by uploading an image or website URL
                      <br />to generate comprehensive test cases with AI assistance.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                      <button
                        onClick={() => window.location.href = '/'}
                        className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold text-lg"
                      >
                        <ImageIcon className="w-6 h-6 mr-3" />
                        Start Generating
                      </button>
                      <button
                        onClick={() => window.open('https://docs.example.com', '_blank')}
                        className="inline-flex items-center px-8 py-4 bg-white border-2 border-gray-200 text-gray-700 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-semibold"
                      >
                        <FileText className="w-5 h-5 mr-2" />
                        View Documentation
                      </button>
                    </div>
                    
                    {/* Feature Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                          <ImageIcon className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Image Analysis</h4>
                        <p className="text-gray-600 text-sm">Upload screenshots or UI mockups for intelligent test case generation</p>
                      </div>
                      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Smart Generation</h4>
                        <p className="text-gray-600 text-sm">AI-powered test case creation with multiple testing scenarios</p>
                      </div>
                      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-100 shadow-lg">
                        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                          <Download className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="font-bold text-gray-900 mb-2">Export & Share</h4>
                        <p className="text-gray-600 text-sm">Download test cases in various formats for your testing workflow</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-8">
                {currentRecords.map((record) => (
                  <div key={record.id} className="group bg-white rounded-2xl shadow-lg border border-gray-200 hover:shadow-xl hover:border-blue-300 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
                    {/* Card Header with Vibrant Gradient Background */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 border-b border-gray-200">
                      <div className="flex items-start justify-between w-full">
                        <div className="flex items-center space-x-6 flex-1">
                          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg transition-all duration-200">
                            <ImageIcon className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-xl font-bold text-gray-800 transition-all duration-200">
                                {record.imageName}
                              </h3>
                              {/* Action Buttons - Inline with title */}
                              <div className="flex items-center space-x-2 flex-shrink-0" style={{marginRight: '49px'}}>
                                <button
                                  onClick={() => handleViewDetails(record)}
                                  className="inline-flex items-center px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-medium hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500/30 transition-all duration-200 shadow-sm hover:shadow-md"
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </button>
                                <button
                                  onClick={() => handleDeleteRecord(record.id)}
                                  className="inline-flex items-center px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-xs font-medium hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500/30 transition-all duration-200 shadow-sm hover:shadow-md"
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Delete
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-blue-500 text-white shadow-sm transition-all duration-200">
                                <FileText className="w-4 h-4 mr-2" />
                                {record.totalCases} test cases
                              </span>
                              <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 transition-all duration-200">
                                {formatFileSize(record.imageSize)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Card Body */}
                    <div className="p-6 bg-white">
                      {/* Metadata Row */}
                      <div className="space-y-4 mb-8">
                        <div className="flex items-start gap-4">
                          <Calendar className="w-5 h-5 text-gray-400 mt-1" />
                          <div>
                            <div className="text-sm font-semibold text-gray-700 mb-1">Created:</div>
                            <div className="text-lg text-gray-900">{formatDate(record.createdAt)}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="w-5 h-5 mt-1 flex justify-center">
                            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-700 mb-1">Status:</div>
                            <div className="text-lg font-semibold text-green-600">✓ Completed</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Test Types and Case Types */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
                        <div>
                          <div className="text-lg font-semibold text-gray-700 mb-4">Test Types</div>
                          <div className="flex flex-wrap gap-2">
                            {record.testTypes?.map((type, index) => (
                              <span key={index} className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium ${getTestTypeColor(type)} transition-all duration-200`}>
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                           <div className="text-lg font-semibold text-gray-700 mb-4">Case Types</div>
                           <div className="flex flex-wrap gap-2">
                             {record.caseTypes?.map((type, index) => (
                               <span key={index} className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium ${getCaseTypeColor(type)} transition-all duration-200`}>
                                 {type}
                               </span>
                             ))}
                           </div>
                         </div>
                      </div>
                      
                      {/* Image Analysis Preview */}
                      {record.imageAnalysis && (
                        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-all duration-200">
                          <div className="flex items-start space-x-4">
                            <div className="p-3 bg-blue-500 rounded-lg shadow-sm">
                              <Eye className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                AI Analysis Preview
                                <div className="ml-2 w-2 h-2 bg-green-500 rounded-full"></div>
                              </h4>
                              <p className="text-gray-700 leading-relaxed text-sm bg-white p-3 rounded border border-gray-100 overflow-hidden">
                                {record.imageAnalysis.substring(0, 250)}...
                              </p>
                              <button className="mt-3 inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200">
                                Read more →
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Enhanced Pagination */}
              {totalPages > 1 && (
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6 transition-all duration-300">
                  <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                    {/* Results Info */}
                    <div className="flex items-center space-x-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div className="p-3 bg-blue-500 rounded-lg shadow-sm">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-lg font-semibold text-gray-800">
                          {indexOfFirstRecord + 1} - {Math.min(indexOfLastRecord, filteredHistory.length)} of {filteredHistory.length}
                        </div>
                        <div className="text-gray-600 text-sm font-medium bg-gray-100 px-2 py-1 rounded">
                          Total results found
                        </div>
                      </div>
                    </div>
                    
                    {/* Pagination Controls */}
                    <div className="flex items-center space-x-4">
                      {/* Previous Button */}
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border border-gray-300"
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Previous</span>
                      </button>
                      
                      {/* Page Numbers */}
                      <div className="flex items-center space-x-2">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                          if (page === 1 || page === totalPages || (page >= currentPage - 2 && page <= currentPage + 2)) {
                            return (
                              <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`w-10 h-10 rounded-lg text-sm font-medium transition-all duration-200 ${
                                  currentPage === page
                                    ? 'bg-blue-500 text-white shadow-sm'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                }`}
                              >
                                {page}
                              </button>
                            )
                          } else if (page === 2 && currentPage > 4) {
                            return (
                              <div key={page} className="flex items-center justify-center w-10 h-10">
                                <span className="text-gray-400 font-medium text-lg">⋯</span>
                              </div>
                            )
                          } else if (page === totalPages - 1 && currentPage < totalPages - 3) {
                            return (
                              <div key={page} className="flex items-center justify-center w-10 h-10">
                                <span className="text-gray-400 font-medium text-lg">⋯</span>
                              </div>
                            )
                          }
                          return null
                        })}
                      </div>
                      
                      {/* Next Button */}
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 border border-gray-300"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </button>
                    </div>
                    
                    {/* Quick Jump */}
                    <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <span className="text-sm font-medium text-gray-700">Jump to:</span>
                      <select
                        value={currentPage}
                        onChange={(e) => handlePageChange(parseInt(e.target.value))}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white hover:border-gray-400 cursor-pointer"
                      >
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <option key={page} value={page}>
                            Page {page}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {!loading && filteredHistory.length > 0 && totalPages <= 1 && (
            <div className="text-center py-8">
              <p className="text-gray-600 font-medium text-lg">
                Showing all {filteredHistory.length} records
                {filteredHistory.length !== testCaseHistory.length && (
                  <span> (filtered from {testCaseHistory.length} total)</span>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default History