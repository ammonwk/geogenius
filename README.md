# GeoGenius: AI-Powered Advertisement Localization

GeoGenius is a web-based advertisement localization tool that uses AI to create hyper-local variations of your advertisements. It integrates local humor, cultural references, and regional adaptations to make your ads resonate better with specific audiences around the world.

## Features

- Upload advertisements through drag-and-drop, copy-paste, or file selection
- Target up to three different countries simultaneously
- AI-generated localization instructions using Google's Gemini AI
- Image editing using OpenAI's gpt-image-1 model
- Real-time progress updates
- Interactive results display with full-size preview

## Technologies Used

### Frontend
- React 19
- TypeScript
- Tailwind CSS
- React Dropzone for file uploads
- Axios for HTTP requests
- Socket.IO for real-time updates

### Backend
- Express.js 
- Node.js
- Google Gemini AI API for generating localization instructions
- OpenAI API for image editing
- Socket.IO for real-time communication
- Multer for file uploads

## Setup Instructions

### Prerequisites
- Node.js (v18 or later recommended)
- npm or yarn
- Google Gemini API key
- OpenAI API key

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/geogenius.git
   cd geogenius
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd service
   npm install
   ```

4. Configure environment variables:
   - Create a `.env` file in the `service` directory with the following:
   ```
   # API Keys
   GEMINI_API_KEY=your_gemini_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:5173
   
   # Server port
   PORT=6004
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd service
   npm run dev
   ```

2. In a separate terminal, start the frontend development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

## How It Works

1. **Upload an Advertisement**: Upload your original advertisement image using drag-and-drop, copy-paste, or file selection.

2. **Select Target Countries**: Choose up to three target countries for localization from the dropdown menus.

3. **Generate Localized Versions**: Click the "Localize Advertisement" button to start the process.

4. **Behind the Scenes**:
   - The image and country selections are sent to the backend
   - For each country, Google's Gemini AI analyzes the image and generates detailed localization instructions
   - These instructions are sent to OpenAI's image editing API to create localized versions
   - Real-time progress updates are shown during the process

5. **View Results**: The localized advertisements are displayed for each country with the option to view them full-size.

## API Keys

### Google Gemini API
1. Go to https://ai.google.dev/
2. Create or sign in to your Google account
3. Navigate to the API section and generate an API key
4. Copy the key to your `.env` file

### OpenAI API
1. Go to https://platform.openai.com/
2. Create or sign in to your OpenAI account
3. Navigate to the API keys section and create a new secret key
4. Copy the key to your `.env` file

## Deployment

### Frontend Deployment
The frontend can be built for production using:
```bash
npm run build
```

This will create a `dist` directory with the compiled assets that can be deployed to any static hosting service like Netlify, Vercel, or GitHub Pages.

### Backend Deployment
The backend can be deployed to services like Heroku, Railway, or any Node.js-compatible hosting platform:

1. Build the TypeScript code:
```bash
cd service
npm run build
```

2. Start the production server:
```bash
npm start
```

Remember to set the environment variables in your production environment.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- Google Gemini AI for text analysis and instruction generation
- OpenAI for image editing capabilities
- React and Tailwind CSS for the frontend framework and styling