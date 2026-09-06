import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { analyzeMood } from "./moodAnalyzer.js";

dotenv.config();

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "emotIQ backend is working!"
  });
});

app.post("/api/mood/analyze", async (req, res) => {
  try {
    const { journalText } = req.body;

    if (!journalText || !journalText.trim()) {
      return res.status(400).json({
        success: false,
        error: "Journal text is required"
      });
    }

    console.log("Received journal entry for analysis.");

    const analysis = await analyzeMood(journalText);

    console.log("Gemini analysis completed successfully.");

    res.status(200).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error("====================================");
    console.error("MOOD ANALYSIS ERROR");
    console.error("====================================");
    console.error(error);
    console.error("====================================");

    res.status(500).json({
      success: false,
      error: error.message || "Mood analysis failed"
    });
  }
});

app.listen(PORT, () => {
  console.log("====================================");
  console.log(`emotIQ backend running on http://localhost:${PORT}`);

  if (process.env.GEMINI_API_KEY) {
    console.log("Gemini API key detected.");
  } else {
    console.log("WARNING: GEMINI_API_KEY is missing.");
  }

  console.log("====================================");
});