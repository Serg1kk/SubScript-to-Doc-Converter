import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const formatTextWithGemini = async (rawText: string): Promise<string> => {
  if (!apiKey) {
    console.warn("No API Key found for Gemini. Returning raw text.");
    return rawText;
  }

  try {
    // Gemini 2.5 Flash is efficient for large context
    const model = 'gemini-2.5-flash';
    
    // Chunking might be needed for extremely large files, but Flash has 1M context.
    // We will assume typical subtitle files fit within context.
    
    const prompt = `
      You are an expert editor. 
      Convert the following raw subtitle text into a clean, well-formatted document.
      
      Rules:
      1. Remove any remaining artifacts like line numbers or timestamps if present.
      2. Fix broken sentence structures caused by subtitle line breaks.
      3. Organize the text into logical paragraphs.
      4. Correct obvious typos or OCR errors.
      5. Do NOT summarize. Keep the full content.
      6. Return ONLY the formatted text.

      Raw Text:
      ${rawText}
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || rawText;

  } catch (error) {
    console.error("Gemini processing failed:", error);
    // Fallback to raw text if AI fails
    return rawText;
  }
};