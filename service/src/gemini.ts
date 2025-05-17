import { GoogleGenAI } from "@google/genai";

// Load environment variables
import dotenv from 'dotenv';
dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
const modelName = 'gemini-2.5-flash-preview-04-17';

if (!geminiApiKey) {
  console.error('GEMINI_API_KEY environment variable is not set');
}

/**
 * Sleep function for implementing delays
 * @param ms Milliseconds to sleep
 * @returns Promise that resolves after specified milliseconds
 */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generates localization instructions using Google's Gemini API
 * @param imageBuffer Buffer containing the image
 * @param country Target country for localization
 * @param progressCallback Callback for progress updates
 * @returns String containing localization instructions
 */
export async function generateLocalizationInstructions(
  imageBuffer: Buffer,
  country: string,
  progressCallback?: (message: string) => void
): Promise<string> {
  const MAX_RETRIES = 3;
  let attempt = 0;
  let lastError = null;

  while (attempt < MAX_RETRIES) {
    try {
      if (progressCallback) {
        progressCallback(`Initializing Gemini API (attempt ${attempt + 1}/${MAX_RETRIES})...`);
      }

      // Initialize Gemini API
      const genAI = new GoogleGenAI({ apiKey: geminiApiKey });

      // Convert buffer to base64 for Gemini API
      const base64Image = imageBuffer.toString('base64');

      // Create prompt template
      const promptTemplate = `
The attached image is a successful advertisement, but it isn't currently targeted at your specific audience.

Your task is to provide explicit, clear, and actionable instructions describing exactly how to visually adapt and localize the given advertisement image to specifically appeal to audiences in \`${country}\`. Your response must consist of specific image-editing instructions intended for direct execution by an image generation API—do not use vague or advisory language (e.g., avoid saying "consider" or "suggest"). Instead, always use direct, concrete commands (e.g., "Change," "Replace," "Add," "Translate," etc.).

In your response, provide explicit instructions covering the following elements clearly numbered as shown:

**1. Text Translation:**

* Explicitly state how to translate all visible text on the advertisement into a language or dialect naturally spoken and clearly understood in \`${country}\`.
* Specify exact localized wording for taglines, headlines, CTAs, and brand messaging.

**2. Cultural and Visual References:**

* Identify and instruct specific changes to visual elements to include culturally meaningful symbols, icons, landmarks, or references relevant to \`${country}\`.
* Clearly instruct adding visual details or replacing existing imagery to resonate culturally (e.g., national colors, iconic landmarks, local traditions, symbols, or popular sports).

**3. Model Representation:**

* Provide specific instructions about altering the ethnicity, appearance, attire, or style of models appearing in the advertisement to closely represent and appeal to the target audience from \`${country}\`.
* Explicitly state any specific clothing or styling changes required to authentically reflect local culture, fashion, or context.

**4. Typography and Visual Style:**

* Explicitly instruct any necessary adjustments to typography, font style, or color schemes to align visually with popular aesthetics in \`${country}\`.

**5. Humor, Slang, or Tone (Optional but recommended):**

* Clearly instruct how to incorporate humor, slang, or colloquial language specifically popular in \`${country}\`. Provide exact wording or imagery instructions as appropriate.

**6. Branding Adjustments:**

* Explicitly instruct how to modify brand visibility or emphasis (such as logo size, placement, or branding colors) if required to suit the advertising norms of \`${country}\`.

**7. Legal and Regulatory Compliance (If Applicable):**

* Clearly instruct changes necessary for complying with known advertising regulations, cultural sensitivities, or legal standards within \`${country}\`.

**Important:**

* Ensure each instruction is specific and actionable, directly guiding visual changes to the provided advertisement image.
* The instructions must result in a fully localized advertisement image immediately ready for the \`${country}\` audience, with no ambiguity or additional clarification required.
`;

      if (progressCallback) {
        progressCallback('Preparing image for analysis...');
      }

      // Set up timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timed out')), 60000);
      });

      if (progressCallback) {
        progressCallback('Sending request to Gemini AI...');
      }

      // Call Gemini API
      const model = genAI.models.generateContent({
        model: modelName,
        contents: [
          { 
            role: "user", 
            parts: [
              { text: promptTemplate },
              { inlineData: { mimeType: "image/jpeg", data: base64Image } }
            ] 
          }
        ],
        config: {
          temperature: 0.7,
          maxOutputTokens: 12000,
          stopSequences: ['\n\n\n'],
          thinkingConfig: {
            thinkingBudget: 500,
          }
        }
      });

      const generationResponse = await Promise.race([model, timeoutPromise]);
      
      if (progressCallback) {
        progressCallback('Processing Gemini response...');
      }

      // Extract response text - ensure generationResponse has the expected structure
      if (generationResponse && typeof generationResponse === 'object' && 'text' in generationResponse) {
        const responseText = generationResponse.text;
        // Ensure the response text is a string
        if (typeof responseText === 'string') {
          return responseText;
        }
        return String(responseText); // Convert to string if it's not already a string
      } else {
        throw new Error('Unexpected response format from Gemini API');
      }
    } catch (error) {
      attempt++;
      lastError = error;
      
      // Log the error but don't throw it yet unless we've exhausted all retries
      console.error(`Attempt ${attempt}/${MAX_RETRIES} failed:`, error);
      
      if (progressCallback) {
        progressCallback(`Request failed (attempt ${attempt}/${MAX_RETRIES}). ${attempt < MAX_RETRIES ? 'Retrying...' : 'All attempts failed.'}`);
      }
      
      // If we still have retries left, wait before trying again
      if (attempt < MAX_RETRIES) {
        // Exponential backoff: 2^attempt * 1000ms (1s, 2s, 4s)
        const backoffTime = Math.pow(2, attempt) * 1000;
        if (progressCallback) {
          progressCallback(`Waiting ${backoffTime/1000} seconds before retrying...`);
        }
        await sleep(backoffTime);
      }
    }
  }
  
  // If we've exhausted all retries, throw the last error
  const errorMessage = lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`Failed to generate localization instructions after ${MAX_RETRIES} attempts: ${errorMessage}`);
}