import { useState } from 'react'
import { CheckSquare, Square } from 'lucide-react'

export default function TestTypeSelector({ selectedTestTypes, selectedCaseTypes, onTestTypesChange, onCaseTypesChange }) {
  const testTypes = [
    { id: 'functional', label: 'Functional Testing' },
    { id: 'ui', label: 'UI Testing' },
    { id: 'usability', label: 'Usability Testing' },
    { id: 'accessibility', label: 'Accessibility Testing' }
  ]

  const caseTypes = [
    { id: 'positive', label: 'Positive Cases' },
    { id: 'negative', label: 'Negative Cases' },
    { id: 'edge', label: 'Edge Cases' },
    { id: 'regression', label: 'Regression Cases' }
  ]

  const handleTestTypeChange = (typeId) => {
    const newTypes = selectedTestTypes.includes(typeId)
      ? selectedTestTypes.filter(id => id !== typeId)
      : [...selectedTestTypes, typeId]
    onTestTypesChange(newTypes)
  }

  const handleCaseTypeChange = (typeId) => {
    const newTypes = selectedCaseTypes.includes(typeId)
      ? selectedCaseTypes.filter(id => id !== typeId)
      : [...selectedCaseTypes, typeId]
    onCaseTypesChange(newTypes)
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="form-label">Test Types</h3>
        <div className="checkbox-grid">
          {testTypes.map((type) => (
            <div
              key={type.id}
              className={`checkbox-card ${
                selectedTestTypes.includes(type.id) ? 'selected' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={selectedTestTypes.includes(type.id)}
                onChange={() => handleTestTypeChange(type.id)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="text-sm font-medium cursor-pointer">{type.label}</label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="form-label">Case Types</h3>
        <div className="checkbox-grid">
          {caseTypes.map((type) => (
            <div
              key={type.id}
              className={`checkbox-card ${
                selectedCaseTypes.includes(type.id) ? 'selected' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={selectedCaseTypes.includes(type.id)}
                onChange={() => handleCaseTypeChange(type.id)}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label className="text-sm font-medium cursor-pointer">{type.label}</label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}