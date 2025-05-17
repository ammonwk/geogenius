# GeoGenius: AI-Powered Advertisement Localization

GeoGenius is a web-based advertisement localization tool that uses AI to create hyper-local variations of your advertisements. It integrates local humor, cultural references, and regional adaptations to make your ads resonate better with specific audiences around the world.

## 🚀 Live Demo

**Check out GeoGenius in action: [https://prova-hackathon.ammonkunzler.com/](https://prova-hackathon.ammonkunzler.com/)**

## ✨ Tech Stack

**Frontend:**

[![React](https://img.shields.io/badge/React-19.1.0-%2361DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-%233178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-%2338B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.3.5-%23646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Axios](https://img.shields.io/badge/Axios-1.9.0-blue?style=for-the-badge&logo=axios)](https://axios-http.com/)
[![Socket.IO Client](https://img.shields.io/badge/Socket.IO_Client-4.8.1-grey?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

**Backend:**

[![Node.js](https://img.shields.io/badge/Node.js-18+-success?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.18.2-%23000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0.4-%233178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8.1-grey?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini_AI-blueviolet?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![OpenAI API](https://img.shields.io/badge/OpenAI_API-black?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/developers/)

## Features

- Upload advertisements through drag-and-drop, copy-paste, or file selection
- Target up to three different countries simultaneously
- AI-generated localization instructions using Google's Gemini AI
- Image editing using OpenAI's gpt-image-1 model (conceptual - actual model may vary based on API availability for image editing tasks)
- Real-time progress updates
- Interactive results display with full-size preview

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
   # In the root directory (geogenius)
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

2. In a separate terminal, start the frontend development server (from the root `geogenius` directory):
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
   - These instructions are then conceptually used to guide an image editing process with an OpenAI image model (e.g., DALL·E API for generation based on prompts, or a future image editing model if specified).
   - Real-time progress updates are shown during the process

5. **View Results**: The localized advertisements are displayed for each country with the option to view them full-size.

## API Keys

### Google Gemini API
1. Go to https://ai.google.dev/
2. Create or sign in to your Google account
3. Navigate to the API section and generate an API key
4. Copy the key to your `.env` file in the `service` directory.

### OpenAI API
1. Go to https://platform.openai.com/
2. Create or sign in to your OpenAI account
3. Navigate to the API keys section and create a new secret key
4. Copy the key to your `.env` file in the `service` directory.

## Deployment

### Frontend Deployment
The frontend can be built for production using (from the root `geogenius` directory):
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

Copyright © 2025 Ammon Kunzler. All Rights Reserved.

## Acknowledgements

- Google Gemini AI for text analysis and instruction generation
- OpenAI for image editing capabilities
- React and Tailwind CSS for the frontend framework and styling
- The creators of all the open-source libraries and tools used in this project.