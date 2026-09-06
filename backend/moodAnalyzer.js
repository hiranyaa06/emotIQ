import { GoogleGenAI } from "@google/genai";

export async function analyzeMood(journalText) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from backend/.env");
  }

  const ai = new GoogleGenAI({
    apiKey: apiKey
  });

  const prompt = `
You are the emotional analysis engine for an app called emotIQ.

Analyze the user's journal entry.

Return ONLY valid JSON.
Do not use markdown.
Do not use code fences.

Return exactly this structure:

{
  "mood": "overall mood",
  "moodScore": 1,
  "emotions": [
    {
      "name": "emotion",
      "intensity": 1
    }
  ],
  "themes": [
    "theme"
  ],
  "summary": "short neutral summary",
  "insight": "short supportive insight"
}

Rules:
- moodScore must be between 1 and 10
- emotion intensity must be between 1 and 10
- provide 1 to 5 emotions
- provide 1 to 5 themes
- do not diagnose mental health conditions
- do not claim to be a therapist
- keep the insight supportive and neutral
- base the analysis only on the journal entry

Journal entry:
${journalText}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt
  });

  const text = response.text.trim();

  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Gemini response was not valid JSON:");
    console.error(text);

    throw new Error("Gemini returned an invalid mood analysis.");
  }
}