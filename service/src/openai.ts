import FormData from 'form-data';
import axios, { AxiosError } from 'axios'; // Added AxiosError

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const openaiApiKey = process.env.OPENAI_API_KEY;

if (!openaiApiKey) {
  console.error('OPENAI_API_KEY environment variable is not set');
}

// Helper function to determine if an error is retryable for OpenAI
function isOpenAIRetryableError(error: any): boolean {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    // Retry on network errors (no response) or 5xx server errors
    if (!axiosError.response) { // Network error (e.g., DNS resolution, connection refused)
      return true;
    }
    const statusCode = axiosError.response.status;
    // Retry on 5xx errors (server-side issues) and 408 (Request Timeout), 429 (Too Many Requests - though this should ideally be handled by RateLimitService or a more specific retry policy)
    // For now, focusing on 5xx as per the 502 example.
    return (statusCode >= 500 && statusCode <= 599) || statusCode === 408 || statusCode === 429;
  }
  // Could also check for specific error codes if not an AxiosError but from OpenAI library directly
  return false; // Default to not retry if error type is unknown
}

// Helper function for exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries: number;
    initialDelayMs: number;
    serviceName: string;
    progressCallback?: (message: string) => void;
    isRetryable: (error: any) => boolean;
  }
): Promise<T> {
  const { maxRetries, initialDelayMs, serviceName, progressCallback, isRetryable } = options;
  let attempt = 0;
  let currentDelayMs = initialDelayMs;

  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (error: any) {
      attempt++;
      if (attempt > maxRetries || !isRetryable(error)) {
        if (progressCallback) {
          const attemptsString = attempt > 1 ? `${attempt} attempts` : '1 attempt';
          progressCallback(`${serviceName} request failed after ${attemptsString}. No more retries. Final error: ${error?.message || String(error)}`);
        }
        throw error; // Re-throw the last error or non-retryable error
      }

      const jitter = Math.random() * 1000 * (attempt > 1 ? attempt / 2 : 1); // Add some jitter, slightly increasing with attempts
      const waitTime = currentDelayMs + jitter;
      
      if (progressCallback) {
        progressCallback(
          `${serviceName} request failed (attempt ${attempt}/${maxRetries}). Retrying in ${Math.round(waitTime / 1000)}s... Error: ${error?.message || String(error)}`
        );
      }
      
      await new Promise(resolve => setTimeout(resolve, waitTime));
      currentDelayMs *= 2; // Exponential backoff
    }
  }
  // This line should theoretically be unreachable if maxRetries >= 0
  throw new Error(`${serviceName} retries exhausted unexpectedly.`); 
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
      progressCallback('Preparing image for OpenAI editing...');
    }

    // Create form data for OpenAI API
    const formData = new FormData();
    formData.append('image', imageBuffer, {
      filename: 'image.png',
      contentType: 'image/png',
    });
    formData.append('prompt', instructions);
    formData.append('model', 'gpt-image-1'); // DALL-E 2 for edits, consider "dall-e-3" if using generation with prompt + image as input
    formData.append('n', '1');
    formData.append('size', 'auto'); // "auto" implies DALL-E 2, ensure this is intended. DALL-E 3 options: 1024x1024, 1792x1024, 1024x1792

    const apiCall = () => {
      if (progressCallback) {
        progressCallback('Sending request to OpenAI...');
      }
      return axios.post(
        'https://api.openai.com/v1/images/edits',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            'Authorization': `Bearer ${openaiApiKey}`,
          },
          timeout: 180000, // 3 minutes timeout for the API call itself
        }
      );
    }

    const response = await retryWithBackoff(apiCall, {
      maxRetries: 3, // Total 1 initial + 3 retries = 4 attempts
      initialDelayMs: 3000, // Start with 3 seconds
      serviceName: 'OpenAI Image Edit',
      progressCallback,
      isRetryable: isOpenAIRetryableError
    });
    
    if (progressCallback) {
      progressCallback('Processing OpenAI response...');
    }

    // Extract base64 image from response
    if (response.data && response.data.data && response.data.data.length > 0) {
      const b64Image = response.data.data[0].b64_json;
      if (!b64Image) { // DALL-E 3 might return 'url' instead of 'b64_json' depending on 'response_format'
        throw new Error('No b64_json image data received from OpenAI. Check response_format or model compatibility.');
      }
      return b64Image;
    } else {
      throw new Error('No image data received from OpenAI or unexpected response structure.');
    }
  } catch (error) {
    console.error('Error creating localized image:', error);
    
    let errorMessage = 'Unknown error';
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<any>;
        if (axiosError.response?.data?.error?.message) {
            errorMessage = axiosError.response.data.error.message;
        } else if (axiosError.message) {
            errorMessage = axiosError.message;
        } else {
            errorMessage = `Request failed with status code ${axiosError.response?.status || 'unknown'}`;
        }
    } else if (error instanceof Error) {
        errorMessage = error.message;
    } else {
        errorMessage = String(error);
    }
    // The progressCallback in retryWithBackoff would have already logged retry attempts.
    // This final throw is for the api.ts to catch and report to the user.
    throw new Error(`Failed to create localized image: ${errorMessage}`);
  }
}