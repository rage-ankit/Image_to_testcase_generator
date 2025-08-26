import React, { useState } from 'react'
import { Download, Upload, Trash2, Database, AlertCircle, CheckCircle } from 'lucide-react'
import db from '../services/database'

const DatabaseManager = () => {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showConfirmClear, setShowConfirmClear] = useState(false)

  const showMessage = (type, text) => {
    setMessage({ type, text })
    setTimeout(() => setMessage({ type: '', text: '' }), 5000)
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await db.init()
      const data = db.export()
      
      // Create and download file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `testcase-generator-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showMessage('success', 'Database exported successfully!')
    } catch (error) {
      console.error('Export failed:', error)
      showMessage('error', 'Failed to export database. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleImport = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsImporting(true)
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      
      // Validate the data structure
      if (!data.collections || !data.version) {
        throw new Error('Invalid backup file format')
      }
      
      await db.init()
      const success = db.import(data)
      
      if (success) {
        showMessage('success', 'Database imported successfully! Please refresh the page.')
        // Refresh the page after a short delay
        setTimeout(() => window.location.reload(), 2000)
      } else {
        throw new Error('Import operation failed')
      }
    } catch (error) {
      console.error('Import failed:', error)
      showMessage('error', 'Failed to import database. Please check the file format.')
    } finally {
      setIsImporting(false)
      event.target.value = '' // Reset file input
    }
  }

  const handleClearDatabase = async () => {
    try {
      await db.init()
      db.clear()
      showMessage('success', 'Database cleared successfully! Please refresh the page.')
      setTimeout(() => window.location.reload(), 2000)
    } catch (error) {
      console.error('Clear failed:', error)
      showMessage('error', 'Failed to clear database. Please try again.')
    } finally {
      setShowConfirmClear(false)
    }
  }

  const getDatabaseStats = async () => {
    try {
      await db.init()
      const collections = db.getCollections()
      const stats = {}
      
      for (const collection of collections) {
        stats[collection] = db.count(collection)
      }
      
      return stats
    } catch (error) {
      console.error('Failed to get database stats:', error)
      return {}
    }
  }

  const [dbStats, setDbStats] = useState({})

  React.useEffect(() => {
    getDatabaseStats().then(setDbStats)
  }, [])

  return (
    <div className="database-manager">
      <div className="section-header">
        <Database size={24} />
        <h2>Database Management</h2>
      </div>
      
      {message.text && (
        <div className={`message ${message.type}`}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Database Statistics */}
      <div className="database-stats">
        <h3>Database Statistics</h3>
        <div className="stats-grid">
          {Object.entries(dbStats).map(([collection, count]) => (
            <div key={collection} className="stat-item">
              <span className="stat-label">{collection}:</span>
              <span className="stat-value">{count} records</span>
            </div>
          ))}
        </div>
      </div>

      {/* Export Section */}
      <div className="database-section">
        <div className="section-info">
          <h3>Export Database</h3>
          <p>Download a backup of all your data including test cases, analyses, and settings.</p>
        </div>
        <button 
          onClick={handleExport}
          disabled={isExporting}
          className="btn btn-primary"
        >
          <Download size={16} />
          {isExporting ? 'Exporting...' : 'Export Database'}
        </button>
      </div>

      {/* Import Section */}
      <div className="database-section">
        <div className="section-info">
          <h3>Import Database</h3>
          <p>Restore data from a previously exported backup file. This will replace all current data.</p>
        </div>
        <label className="btn btn-secondary">
          <Upload size={16} />
          {isImporting ? 'Importing...' : 'Import Database'}
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            disabled={isImporting}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {/* Clear Database Section */}
      <div className="database-section danger">
        <div className="section-info">
          <h3>Clear Database</h3>
          <p>Permanently delete all data. This action cannot be undone.</p>
        </div>
        {!showConfirmClear ? (
          <button 
            onClick={() => setShowConfirmClear(true)}
            className="btn btn-danger"
          >
            <Trash2 size={16} />
            Clear All Data
          </button>
        ) : (
          <div className="confirm-actions">
            <button 
              onClick={handleClearDatabase}
              className="btn btn-danger"
            >
              Yes, Clear Everything
            </button>
            <button 
              onClick={() => setShowConfirmClear(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        .database-manager {
          max-width: 800px;
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
          color: #1f2937;
        }

        .message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .message.success {
          background-color: #d1fae5;
          color: #065f46;
          border: 1px solid #a7f3d0;
        }

        .message.error {
          background-color: #fee2e2;
          color: #991b1b;
          border: 1px solid #fca5a5;
        }

        .database-stats {
          background: #f9fafb;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 24px;
        }

        .database-stats h3 {
          margin: 0 0 16px 0;
          color: #374151;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
        }

        .stat-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 12px;
          background: white;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
        }

        .stat-label {
          font-weight: 500;
          color: #6b7280;
          text-transform: capitalize;
        }

        .stat-value {
          font-weight: 600;
          color: #1f2937;
        }

        .database-section {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 24px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .database-section.danger {
          border-color: #fca5a5;
          background-color: #fef2f2;
        }

        .section-info {
          flex: 1;
          margin-right: 20px;
        }

        .section-info h3 {
          margin: 0 0 8px 0;
          color: #1f2937;
          font-size: 16px;
        }

        .section-info p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.5;
        }

        .btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          text-decoration: none;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-primary {
          background-color: #3b82f6;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #2563eb;
        }

        .btn-secondary {
          background-color: #6b7280;
          color: white;
        }

        .btn-secondary:hover:not(:disabled) {
          background-color: #4b5563;
        }

        .btn-danger {
          background-color: #ef4444;
          color: white;
        }

        .btn-danger:hover:not(:disabled) {
          background-color: #dc2626;
        }

        .confirm-actions {
          display: flex;
          gap: 12px;
        }
      `}</style>
    </div>
  )
}

export default DatabaseManager