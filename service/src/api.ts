import { Router, Request } from 'express';
import multer from 'multer';
import { generateLocalizationInstructions } from './gemini';
import { createLocalizedImage } from './openai';
import { Server } from 'socket.io';
import path from 'path';
import fs from 'fs';

// Define a custom request type that includes multer's file property
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Create router
const router = Router();
let io: Server;

// Set socket.io instance
export const setSocketIO = (socketIO: Server) => {
  io = socketIO;
};

// Create an uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// API endpoint to localize advertisement
router.post('/localize', upload.single('image'), async (req: MulterRequest, res) => {
  try {
    // Get the uploaded image and countries from the request
    const image = req.file;
    const countriesJson = req.body.countries;
    
    if (!image) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    if (!countriesJson) {
      return res.status(400).json({ error: 'No countries provided' });
    }

    const countries = JSON.parse(countriesJson);
    const socketId = req.body.socketId;

    // Send initial progress update
    const emitProgress = (message: string) => {
      if (socketId && io) {
        io.to(socketId).emit('progress', message);
      }
    };

    emitProgress('Starting localization process...');
    
    // Create an array to store localized images
    const results: Array<{ country: string, image: string }> = [];

    // Process each country
    for (const country of countries) {
      try {
        emitProgress(`Starting localization for ${country}...`);
        
        // Generate localization instructions using Gemini
        emitProgress(`Generating localization instructions for ${country}...`);
        const instructions = await generateLocalizationInstructions(
          image.buffer, 
          country,
          (message) => emitProgress(`${country}: ${message}`)
        );
        
        // Create localized image using OpenAI
        emitProgress(`Creating localized image for ${country}...`);
        const localizedImage = await createLocalizedImage(
          image.buffer,
          instructions,
          (message) => emitProgress(`${country}: ${message}`)
        );
        
        // Add the result
        results.push({
          country,
          image: `data:image/png;base64,${localizedImage}`
        });
        
        emitProgress(`Completed localization for ${country}`);
        
        // Send partial results if using socket.io
        if (socketId && io) {
          io.to(socketId).emit('result', {
            country,
            image: `data:image/png;base64,${localizedImage}`
          });
        }
      } catch (error) {
        console.error(`Error processing ${country}:`, error);
        // Safely handle the error which could be of unknown type
        const errorMessage = error instanceof Error ? error.message : String(error);
        emitProgress(`Error during localization for ${country}: ${errorMessage}`);
      }
    }

    emitProgress('All localizations completed');
    
    // Return the results as JSON
    return res.json({ success: true, results });
  } catch (error) {
    console.error('Error in localization:', error);
    // Safely handle the error which could be of unknown type
    const errorMessage = error instanceof Error ? error.message : String(error);
    return res.status(500).json({ error: 'Error during localization process', details: errorMessage });
  }
});

export default router;