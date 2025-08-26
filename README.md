# CaseGenie

*From pixels to test cases, like magic.*

A modern web application that uses AI to generate comprehensive test cases from uploaded images and website analysis. Built with React, Tailwind CSS, and powered by Anthropic's Claude AI.

## Features

- 🖼️ **Image Upload**: Drag-and-drop interface for easy image uploading
- 🎯 **Test Type Selection**: Choose from Functional, UI/UX, Usability, and Accessibility testing
- 📝 **Case Type Options**: Generate Positive, Negative, Edge, and Regression test cases
- 🤖 **AI-Powered**: Uses Anthropic's Claude AI to analyze images and generate detailed test cases
- 💾 **Export Options**: Copy to clipboard or download test cases as text files
- 🎨 **Modern UI**: Beautiful, responsive design with Tailwind CSS

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- Anthropic API key

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd casegenie
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit the `.env` file and add your Anthropic API key:
   ```
   VITE_ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## Getting an Anthropic API Key

1. Visit [Anthropic's website](https://www.anthropic.com)
2. Sign up for an account
3. Navigate to the API section
4. Generate a new API key
5. Add the key to your `.env` file

## Usage

1. **Upload an Image**: Drag and drop or click to select an image file (JPEG, PNG, GIF, BMP, WebP)
2. **Select Test Types**: Choose the types of testing you want (Functional, UI/UX, Usability, Accessibility)
3. **Select Case Types**: Choose the types of test cases (Positive, Negative, Edge Cases, Regression)
4. **Generate Test Cases**: Click the "Generate Test Cases" button
5. **Review and Export**: Copy to clipboard or download the generated test cases

## Project Structure

```
src/
├── components/
│   ├── ImageUpload.jsx       # Image upload with drag-and-drop
│   ├── TestTypeSelector.jsx  # Multi-choice selection components
│   └── TestCaseGenerator.jsx # Test case display and export
├── services/
│   └── anthropicService.js   # Anthropic API integration
├── App.jsx                   # Main application component
├── main.jsx                  # Application entry point
└── index.css                 # Tailwind CSS styles
```

## Technologies Used

- **React 18**: Modern React with hooks
- **Vite**: Fast build tool and development server
- **Tailwind CSS**: Utility-first CSS framework
- **Anthropic SDK**: AI integration for image analysis
- **React Dropzone**: File upload with drag-and-drop
- **Lucide React**: Beautiful icons

## Features in Detail

### Image Upload
- Supports multiple image formats
- Drag-and-drop interface
- Image preview with file information
- File size validation (max 10MB)

### Test Type Selection
- **Functional Testing**: Core features and business logic
- **UI/UX Testing**: User interface and experience
- **Usability Testing**: Ease of use and interaction
- **Accessibility Testing**: Compliance with accessibility standards

### Case Type Selection
- **Positive Cases**: Expected behavior with valid inputs
- **Negative Cases**: Error handling with invalid inputs
- **Edge Cases**: Boundary conditions and extreme scenarios
- **Regression Cases**: Ensuring existing functionality works

### AI-Generated Test Cases
The application uses Anthropic's Claude AI to:
- Analyze uploaded images
- Understand UI elements and functionality
- Generate detailed test cases with:
  - Test Case IDs
  - Descriptive titles
  - Preconditions
  - Step-by-step procedures
  - Expected results
  - Priority levels

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on the repository.
