import express from "express";
import getGeminiReply from "../Utils/gemini.js";

const router = express.Router();

router.post("/gemini", async (req, res) => {
  const { prompt, image } = req.body; // image should be base64 encoded

  if (!prompt?.trim()) {
    return res.status(400).json({ 
      error: "Invalid request",
      message: "Prompt is required and cannot be empty"
    });
  }

  try {
    const response = await getGeminiReply(prompt.trim(), image);
    res.json({ 
      success: true,
      response,
      model: "gemini-1.5-flash" 
    });
  } catch (error) {
    console.error("API Error:", error);
    res.status(500).json({ 
      error: "Failed to generate response",
      message: error.message,
      details: "Please check your API key and model configuration"
    });
  }
});

export default router;

