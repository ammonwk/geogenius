import OpenAI from 'openai';
import FormData from 'form-data';
import axios from 'axios';

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  console.error('OPENAI_API_KEY environment variable is not set');
}

/**
 * Creates a localized image using OpenAI's gpt-image-1 model
 * @param imageBuffer Buffer containing the original image
 * @param instructions Instructions for localizing the image
 * @param progressCallback Callback for progress updates
 * @returns Base64 string of the localized image
 */
export async function createLocalizedImage(
  imageBuffer: Buffer,
  instructions: string,
  progressCallback?: (message: string) => void
): Promise<string> {
  try {
    if (progressCallback) {
      progressCallback('Preparing image for editing...');
    }

    // Create form data for OpenAI API
    const formData = new FormData();
    formData.append('image', imageBuffer, {
      filename: 'image.png',
      contentType: 'image/png',
    });
    formData.append('prompt', instructions);
    formData.append('model', 'gpt-image-1');
    formData.append('n', '1');
    formData.append('size', 'auto');

    if (progressCallback) {
      progressCallback('Sending request to OpenAI...');
    }

    // Send request to OpenAI
    const response = await axios.post(
      'https://api.openai.com/v1/images/edits',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${openaiApiKey}`,
        },
        timeout: 180000, // 60 seconds timeout
      }
    );

    if (progressCallback) {
      progressCallback('Processing OpenAI response...');
    }

    // Extract base64 image from response
    if (response.data && response.data.data && response.data.data.length > 0) {
      const b64Image = response.data.data[0].b64_json;
      return b64Image;
    } else {
      throw new Error('No image data received from OpenAI');
    }
  } catch (error) {
    console.error('Error creating localized image:', error);
    
    // Extract more detailed error message if available
    let errorMessage = 'Unknown error';
    if (error && typeof error === 'object') {
      if ('response' in error && error.response && typeof error.response === 'object' &&
          'data' in error.response && error.response.data && typeof error.response.data === 'object' &&
          'error' in error.response.data && error.response.data.error && typeof error.response.data.error === 'object' &&
          'message' in error.response.data.error && typeof error.response.data.error.message === 'string') {
        errorMessage = error.response.data.error.message;
      } else if ('message' in error && typeof error.message === 'string') {
        errorMessage = error.message;
      } else {
        errorMessage = String(error);
      }
    }
    throw new Error(`Failed to create localized image: ${errorMessage}`);
  }
}