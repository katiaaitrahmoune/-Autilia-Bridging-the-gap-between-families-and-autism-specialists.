import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = "gemini-1.5-flash"; 

export default async function getGeminiReply(prompt) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: MODEL_NAME,
      generationConfig: {
        temperature: 0.9,
      },
    });

    let requestPayload;
      // For text-only prompts
      requestPayload = {
        contents: [{
          role: "user",
          parts: [{ text: prompt }]
        }]
      };
    

    const result = await model.generateContent(requestPayload);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error(`Gemini API Error: ${error.message}`);
  }
}