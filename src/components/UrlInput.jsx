import React, { useState } from 'react';
import { Globe, Loader2, AlertCircle } from 'lucide-react';

const UrlInput = ({ onUrlSubmit, isLoading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const validateUrl = (urlString) => {
    try {
      const urlObj = new URL(urlString);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    if (!validateUrl(url)) {
      setError('Please enter a valid URL (must start with http:// or https://)');
      return;
    }

    onUrlSubmit(url);
  };

  const handleUrlChange = (e) => {
    setUrl(e.target.value);
    if (error) setError('');
  };

  return (
    <div className="url-input-container">
      <div className="url-input-header">
        <Globe className="icon" />
        <h3>Website Analysis</h3>
        <p>Enter a website URL to automatically generate comprehensive test cases</p>
      </div>

      <form onSubmit={handleSubmit} className="url-form">
        <div className="input-group">
          <input
            type="text"
            value={url}
            onChange={handleUrlChange}
            placeholder="https://example.com"
            className={`url-input ${error ? 'error' : ''}`}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="analyze-btn"
          >
            {isLoading ? (
              <>
                <Loader2 className="icon spinning" />
                Analyzing...
              </>
            ) : (
              <>
                <Globe className="icon" />
                Analyze Website
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="error-message">
            <AlertCircle className="icon" />
            {error}
          </div>
        )}
      </form>

      <div className="url-features">
        <div className="feature-item">
          <span className="feature-icon">🔍</span>
          <span>Automatic UI element detection</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">⚡</span>
          <span>Comprehensive test case generation</span>
        </div>
        <div className="feature-item">
          <span className="feature-icon">📋</span>
          <span>All test types and cases included</span>
        </div>
      </div>
    </div>
  );
};

export default UrlInput;