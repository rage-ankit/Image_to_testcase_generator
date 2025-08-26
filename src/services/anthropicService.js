import Anthropic from '@anthropic-ai/sdk'

class AnthropicService {
  constructor() {
    this.client = null
    this.initializeClient()
  }

  initializeClient() {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    console.log('API Key loaded:', apiKey ? `Yes (length: ${apiKey.length})` : 'No')
    
    if (!apiKey) {
      console.warn('Anthropic API key not found. Please set VITE_ANTHROPIC_API_KEY in your .env file.')
      return
    }

    try {
      this.client = new Anthropic({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
      })
    } catch (error) {
      console.error('Failed to initialize Anthropic client:', error)
    }
  }

  async convertImageToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = reader.result.split(',')[1] // Remove data:image/...;base64, prefix
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  getMediaType(file) {
    const mimeType = file.type
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'image/jpeg'
    if (mimeType.includes('png')) return 'image/png'
    if (mimeType.includes('gif')) return 'image/gif'
    if (mimeType.includes('webp')) return 'image/webp'
    return 'image/jpeg' // Default fallback
  }

  generateTestCasePrompt(testTypes, caseTypes) {
    const testTypeDescriptions = {
      functional: 'functional testing (testing core features and business logic)',
      ui: 'UI/UX testing (testing visual elements, layout, and user experience)',
      integration: 'integration testing (testing how different components work together)',
      api: 'API testing (testing backend endpoints and data flow)',
      performance: 'performance testing (testing speed, load times, and responsiveness)',
      security: 'security testing (testing for vulnerabilities and data protection)'
    }

    const caseTypeDescriptions = {
      positive: 'positive test cases (testing expected behavior with valid inputs)',
      negative: 'negative test cases (testing error handling with invalid inputs)',
      boundary: 'boundary test cases (testing edge cases and limits)'
    }

    const selectedTestTypes = testTypes.map(type => testTypeDescriptions[type]).join(', ')
    const selectedCaseTypes = caseTypes.map(type => caseTypeDescriptions[type]).join(', ')

    return `You are a QA expert analyzing a UI screenshot to generate comprehensive test cases based on detailed testing rules.

Analyze the provided screenshot and identify all UI elements present. For each element, follow these specific testing guidelines:

**ELEMENT-SPECIFIC RULES:**
- **Buttons**: Verify visibility, enabled/disabled state, click actions, keyboard support, double-click prevention
- **Input Fields**: Verify placeholder text, valid/invalid input handling, copy-paste, max length, special characters, security (XSS/SQL injection)
- **Forms**: Verify field validation, submission with valid/invalid data, error messages, reset functionality
- **Navigation**: Verify header/footer consistency, link navigation, breadcrumbs, menu functionality
- **Interactive Elements**: Verify dropdowns, checkboxes, radio buttons, toggles, sliders, modals, tooltips
- **Content Elements**: Verify images (alt text, scaling), tables (sorting, filtering), lists, cards
- **Mobile Elements**: Verify responsive behavior, touch gestures, pull-to-refresh, bottom navigation

**UNIVERSAL COVERAGE (apply to ALL elements):**
- Functional Testing: Core functionality works as expected
- UI/UX Testing: Layout, alignment, fonts, colors, responsiveness, accessibility
- Positive Testing: Valid inputs and expected behavior
- Negative Testing: Invalid inputs, error handling, blocked actions
- Boundary Testing: Min, max, empty, null, large inputs
- Security Testing: XSS, SQL injection, auth bypass, data leakage
- Accessibility Testing: WCAG compliance, screen reader, keyboard navigation
- Performance Testing: Response under load, scalability
- Compatibility Testing: Browser/device/OS variations

Generate comprehensive test cases covering:
- ${selectedTestTypes}
- ${selectedCaseTypes}

Return test cases in JSON format:
{
  "testCases": [
    {
      "id": "TC001",
      "title": "Detailed test case title based on specific element rules",
      "element": "Specific UI element being tested",
      "testType": "${testTypes.join('" or "')}",
      "caseType": "${caseTypes.join('" or "')}",
      "priority": "High", "Medium", or "Low",
      "steps": [
        "Step 1: Specific action based on element rules",
        "Step 2: Verification step"
      ],
      "expectedResult": "Expected outcome based on element-specific behavior",
      "testData": "Required test data or N/A"
    }
  ]
}

IMPORTANT: Return ONLY the JSON object. Generate 20-30 detailed test cases covering all identified elements with their specific rules.`
  }

  async generateTestCases(imageFile, testTypes, caseTypes) {
    if (!this.client) {
      throw new Error('Anthropic client not initialized. Please check your API key.')
    }

    if (!imageFile || testTypes.length === 0 || caseTypes.length === 0) {
      throw new Error('Missing required parameters: image file, test types, or case types')
    }

    try {
      // Convert image to base64
      const base64Image = await this.convertImageToBase64(imageFile)
      const mediaType = this.getMediaType(imageFile)

      // Generate the prompt
      const prompt = this.generateTestCasePrompt(testTypes, caseTypes)

      // Make API call to Anthropic
      const response = await this.client.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 8000,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: mediaType,
                  data: base64Image
                }
              },
              {
                type: 'text',
                text: prompt
              }
            ]
          }
        ]
      })

      return response.content[0].text
    } catch (error) {
      console.error('Error generating test cases:', error)
      
      if (error.message.includes('API key')) {
        throw new Error('Invalid API key. Please check your Anthropic API key configuration.')
      } else if (error.message.includes('rate limit')) {
        throw new Error('Rate limit exceeded. Please try again in a few moments.')
      } else if (error.message.includes('image')) {
        throw new Error('Error processing image. Please ensure the image is valid and try again.')
      } else {
        throw new Error(`Failed to generate test cases: ${error.message}`)
      }
    }
  }

  async generateTestCasesFromUrl(customPrompt, screenshot = null, maxTokens = 8000) {
    console.log('generateTestCasesFromUrl called with prompt length:', customPrompt?.length)
    console.log('Screenshot provided:', !!screenshot)
    console.log('Max tokens:', maxTokens)
    
    if (!this.client) {
      console.error('Anthropic client not initialized')
      throw new Error('Anthropic client not initialized. Please check your API key.')
    }

    if (!customPrompt) {
      throw new Error('Missing required parameter: custom prompt')
    }

    try {
      console.log('Making API call to Anthropic...')
      
      // Prepare content for the message
      let content;
      
      if (screenshot) {
        content = [
          {
            type: 'text',
            text: customPrompt
          },
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: screenshot.includes('base64,') ? screenshot.split('base64,')[1] : screenshot
            }
          }
        ];
      } else {
        content = customPrompt;
      }
      
      // Make API call to Anthropic
      const requestBody = {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: maxTokens || 4000,
        messages: [
          {
            role: 'user',
            content: content
          }
        ]
      };
      
      console.log('Request body structure:', {
        model: requestBody.model,
        max_tokens: requestBody.max_tokens,
        messageCount: requestBody.messages.length,
        contentType: Array.isArray(requestBody.messages[0].content) ? 'multipart' : 'text',
        hasScreenshot: !!screenshot
      });
      
      const response = await this.client.messages.create(requestBody)

      console.log('API response received, content length:', response.content[0].text?.length)
      return response.content[0].text
    } catch (error) {
      console.error('Error generating test cases from URL:', error)
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        response: error.response?.data || error.response,
        stack: error.stack
      })
      
      if (error.message.includes('API key')) {
        throw new Error('Invalid API key. Please check your Anthropic API key configuration.')
      } else if (error.message.includes('rate limit')) {
        throw new Error('Rate limit exceeded. Please try again in a few moments.')
      } else if (error.status === 400) {
        throw new Error(`Bad Request (400): ${error.message}. Check API parameters and prompt format.`)
      } else {
        throw new Error(`Failed to generate test cases: ${error.message}`)
      }
    }
  }
}

// Export a singleton instance
export default new AnthropicService()