import { useState, useCallback } from 'react'
import { Upload, X, Image as ImageIcon } from 'lucide-react'

export default function ImageUpload({ onImageUpload, uploadedImage }) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find(file => file.type.startsWith('image/'))
    
    if (imageFile) {
      onImageUpload(imageFile)
    }
  }, [onImageUpload])

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file)
    }
  }, [onImageUpload])

  const removeImage = () => {
    onImageUpload(null)
  }

  if (uploadedImage) {
    return (
      <div className="uploaded-image-container">
        <div className="uploaded-image">
          <img
            src={uploadedImage.preview}
            alt="Uploaded"
            className="uploaded-image-preview"
          />
          <button
            onClick={removeImage}
            className="remove-image-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="uploaded-image-info">
          {uploadedImage.file.name} ({(uploadedImage.file.size / 1024 / 1024).toFixed(2)} MB)
        </p>
      </div>
    )
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`upload-area ${isDragOver ? 'dragover' : ''}`}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        id="image-upload"
      />
      <label htmlFor="image-upload" className="upload-label">
        <div className="upload-content">
          <div className={`upload-icon ${isDragOver ? 'dragover' : ''}`}>
            <Upload className="h-8 w-8" />
          </div>
          <div className="upload-text">
            <p className="upload-title">
              Drop your image here or click to browse
            </p>
            <p className="upload-subtitle">
              Supports PNG, JPG, JPEG, GIF up to 10MB
            </p>
          </div>
        </div>
      </label>
    </div>
  )
}