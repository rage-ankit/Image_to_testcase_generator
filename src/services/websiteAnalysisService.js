import anthropicService from './anthropicService.js';

// Website analysis service for URL-based test case generation
export class WebsiteAnalysisService {
  constructor() {
    this.apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  }

  // Analyze website and generate comprehensive test cases
  async analyzeWebsite(url, additionalPrompt = '') {
    console.log('Starting website analysis for:', url);
    try {
      // Step 1: Get website screenshot and metadata
      console.log('Step 1: Capturing website data...');
      const websiteData = await this.captureWebsiteData(url);
      console.log('Website data captured:', websiteData);
      
      // Step 2: Generate comprehensive test cases for all types
      console.log('Step 2: Generating test cases...');
      const testCases = await this.generateComprehensiveTestCases(websiteData, additionalPrompt);
      console.log('Test cases generated, length:', testCases?.length || 'N/A');
      
      return {
        success: true,
        data: {
          url: url,
          title: websiteData.title,
          description: websiteData.description,
          testCases: testCases,
          analysisTimestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Website analysis failed:', error);
      return {
        success: false,
        error: error.message || 'Failed to analyze website'
      };
    }
  }

  // Capture website data using a screenshot service
  async captureWebsiteData(url) {
    try {
      // For now, we'll use a simple approach to get basic website info
      // In a production environment, you might want to use a service like:
      // - Puppeteer/Playwright for screenshots
      // - A screenshot API service
      // - Web scraping for metadata
      
      const response = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url`);
      
      if (!response.ok) {
        throw new Error('Failed to capture website data');
      }
      
      const data = await response.json();
      console.log('Microlink.io response:', data);
      
      if (data.status !== 'success') {
        throw new Error('Website capture service returned an error');
      }
      
      return {
        url: url,
        title: data.data.title || 'Website',
        description: data.data.description || 'Website analysis',
        screenshot: data.data.screenshot?.url,
        favicon: data.data.logo?.url
      };
    } catch (error) {
      // Fallback: create basic website data without screenshot
      console.warn('Screenshot capture failed, using fallback method:', error.message);
      
      // Try alternative screenshot service as fallback
      try {
        console.log('Attempting alternative screenshot service...');
        const fallbackResponse = await fetch(`https://htmlcsstoimage.com/demo_run?url=${encodeURIComponent(url)}`);
        
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          return {
            url: url,
            title: this.extractDomainName(url),
            description: `Website analysis for ${url}`,
            screenshot: fallbackData.url || null,
            favicon: null
          };
        }
      } catch (fallbackError) {
        console.warn('Alternative screenshot service also failed:', fallbackError.message);
      }
      
      // Final fallback: basic website data without screenshot
      return {
        url: url,
        title: this.extractDomainName(url),
        description: `Website analysis for ${url}`,
        screenshot: null,
        favicon: null
      };
    }
  }

  // Generate comprehensive test cases for all test types and case types
  async generateComprehensiveTestCases(websiteData, additionalPrompt = '') {
    const prompt = this.createComprehensiveAnalysisPrompt(websiteData, additionalPrompt);
    
    try {
      console.log('Calling Anthropic API with prompt length:', prompt.length);
      console.log('Screenshot available:', !!websiteData.screenshot);
      console.log('Token limit:', 8000);
      
      // Use the new URL-specific method for generating test cases with token limit under 8192
      const result = await anthropicService.generateTestCasesFromUrl(
        prompt,
        websiteData.screenshot,
        8000 // Token limit under 8192 to avoid API errors
      );
      console.log('Raw API response received, length:', result?.length);
      
      // The API returns a string, so we need to return it as-is
      // The TestCaseGenerator will handle the JSON parsing
      return result;
    } catch (error) {
      console.error('Test case generation failed:', error);
      console.error('Error type:', typeof error);
      console.error('Error constructor:', error.constructor.name);
      console.error('Full error object:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      throw new Error(`Failed to generate test cases from website analysis: ${error.message}`);
    }
  }

  // Create a comprehensive analysis prompt for the AI
  createComprehensiveAnalysisPrompt(websiteData, additionalPrompt = '') {
    return `You are a QA expert analyzing a website to generate comprehensive test cases.

Website: ${websiteData.url}
Title: ${websiteData.title || 'N/A'}
${websiteData.screenshot ? 'Screenshot: Available' : 'Screenshot: Not available'}
${additionalPrompt ? `
Specific Requirements for ${websiteData.url}: ${additionalPrompt}

IMPORTANT: Ensure all test cases are tailored to the specific requirements above and the nature of ${websiteData.url}.` : ''}

Generate 10-15 test cases covering:

**UI Elements to Test:**
- Buttons (click, states, accessibility)
- Input fields (validation, security, limits)
- Navigation (header, footer, menus, links)
- Forms (validation, submission, errors)
- Images (loading, alt text, responsive)
- Interactive elements (dropdowns, modals, tooltips)

**Test Types to Include:**
- Functional: Core features work correctly
- UI/UX: Layout, design, responsiveness
- Security: XSS, injection, authentication
- Accessibility: WCAG compliance, keyboard navigation
- Performance: Load times, responsiveness
- Compatibility: Cross-browser, mobile
- Negative: Error handling, invalid inputs

Return ONLY valid JSON:
{
  "testCases": [
    {
      "id": "TC001",
      "title": "Test case title",
      "element": "UI element being tested",
      "testType": "functional|ui|security|accessibility|performance|compatibility|negative",
      "caseType": "positive|negative|boundary",
      "priority": "High|Medium|Low",
      "steps": [
        "Step 1: Action to perform",
        "Step 2: Verification step"
      ],
      "expectedResult": "Expected outcome",
      "testData": "Test data or N/A"
    }
  ]
}`;
  }

  // Extract domain name from URL for fallback title
  extractDomainName(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return 'Website';
    }
  }
}

// Export singleton instance
export const websiteAnalysisService = new WebsiteAnalysisService();