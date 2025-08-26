import React from 'react'

const Home = () => {
  return (
    <div className="home-page">
      {/* Top Logo */}
      <div className="top-logo">
        <svg className="logo-top-left" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
          {/* Clipboard with checkmarks */}
          <rect x="150" y="180" width="120" height="160" rx="8" fill="none" stroke="#4A5568" strokeWidth="8"/>
          <rect x="160" y="160" width="100" height="20" rx="4" fill="#4A5568"/>
          
          {/* Checkmarks */}
          <g fill="#4A5568">
            <path d="M175 210 L185 220 L205 200" stroke="#4A5568" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="215" y="205" width="40" height="4" rx="2"/>
            
            <path d="M175 240 L185 250 L205 230" stroke="#4A5568" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="215" y="235" width="40" height="4" rx="2"/>
            
            <path d="M175 270 L185 280 L205 260" stroke="#4A5568" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="215" y="265" width="40" height="4" rx="2"/>
          </g>
          
          {/* Magic wand */}
          <g transform="translate(280, 180)">
            <line x1="0" y1="80" x2="60" y2="20" stroke="#4A5568" strokeWidth="6" strokeLinecap="round"/>
            <circle cx="65" cy="15" r="8" fill="#4A5568"/>
            
            {/* Stars */}
            <g fill="#4A5568">
              <path d="M75 25 L80 35 L90 30 L85 40 L95 45 L85 50 L90 60 L80 55 L75 65 L70 55 L60 60 L65 50 L55 45 L65 40 L60 30 L70 35 Z"/>
              <path d="M45 5 L48 12 L55 10 L52 17 L59 20 L52 23 L55 30 L48 28 L45 35 L42 28 L35 30 L38 23 L31 20 L38 17 L35 10 L42 12 Z"/>
              <circle cx="100" cy="10" r="3"/>
              <circle cx="25" cy="45" r="2"/>
            </g>
          </g>
          
          {/* CaseGenie Text */}
          <text x="400" y="280" fontSize="72" fontWeight="bold" fill="#4A5568" fontFamily="Arial, sans-serif">CaseGenie</text>
        </svg>
      </div>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">CaseGenie</h1>
          <p className="hero-tagline">From pixels to test cases, like magic.</p>
          
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => window.location.href = '/auth'}>
              Get Started
            </button>
            <button className="btn btn-secondary" onClick={() => window.location.href = '/auth'}>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Our Customers Section */}
      <section className="customers-section">
        <div className="section-container">
          <h2 className="section-title">Our Customers</h2>
          <div className="customers-grid">
            <div className="customer-card">
              <div className="customer-logo">
                <h3>QAble</h3>
              </div>
              <p className="customer-description">
                Leading QA automation platform trusted by enterprise teams worldwide.
              </p>
            </div>
            
            <div className="customer-card">
              <div className="customer-logo">
                <h3>Linearloop</h3>
              </div>
              <p className="customer-description">
                Innovative software development company building next-generation solutions.
              </p>
            </div>
            
            <div className="customer-card">
              <div className="customer-logo">
                <h3>BetterBugs</h3>
              </div>
              <p className="customer-description">
                Advanced bug tracking and quality assurance management platform.
              </p>
            </div>
            
            <div className="customer-card">
              <div className="customer-logo">
                <h3>BetterCases</h3>
              </div>
              <p className="customer-description">
                Comprehensive test case management solution for modern development teams.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-container">
          <h2 className="section-title">Why Choose CaseGenie?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🖼️</div>
              <h3>Image Analysis</h3>
              <p>Upload screenshots and get comprehensive test cases generated automatically using AI.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🌐</div>
              <h3>Website Analysis</h3>
              <p>Analyze any website URL and receive detailed test scenarios covering all aspects.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Lightning Fast</h3>
              <p>Generate test cases in seconds, not hours. Boost your testing productivity instantly.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Precise & Accurate</h3>
              <p>AI-powered analysis ensures comprehensive coverage and relevant test scenarios.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="footer-section">
        <div className="footer-content">
          <p className="footer-tagline">"इधर से Image डालो, उधर से Test cases निकलेंगे!"</p>
        </div>
      </footer>
    </div>
  )
}

export default Home