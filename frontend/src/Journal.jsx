import { useState } from "react";
import "./Journal.css";

import { auth, db } from "./firebase";
import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

const API_URL = "https://emotiq-backend.vercel.app";

function Journal() {
  const [journalText, setJournalText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyzeMood() {
    if (!journalText.trim()) {
      return;
    }

    if (!auth.currentUser) {
      setError("Please sign in before saving a journal.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch(
        `${API_URL}/api/mood/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            journalText: journalText
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Mood analysis failed"
        );
      }

      const newAnalysis = data.analysis;

      setAnalysis(newAnalysis);

      const userId = auth.currentUser.uid;

      const journalCollection = collection(
        db,
        "users",
        userId,
        "journalEntries"
      );

      await addDoc(journalCollection, {
        text: journalText,
        mood: newAnalysis.mood,
        moodScore: Number(newAnalysis.moodScore),
        emotions: newAnalysis.emotions || [],
        themes: newAnalysis.themes || [],
        summary: newAnalysis.summary || "",
        insight: newAnalysis.insight || "",
        timestamp: serverTimestamp()
      });

      console.log(
        "Journal entry saved to Firestore successfully."
      );

      setJournalText("");

    } catch (error) {
      console.error(
        "Journal analysis/save error:",
        error
      );

      setError(
        error.message ||
        "Unable to analyze or save your journal right now."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="journal-page">

      <div className="journal-header">

        <p className="eyebrow">
          YOUR SAFE SPACE ✨
        </p>

        <h1>
          How are you feeling today?
        </h1>

        <p>
          Put your thoughts into words.
          There are no right or wrong answers.
        </p>

      </div>

      <div className="journal-card">

        <textarea
          value={journalText}
          onChange={(event) =>
            setJournalText(event.target.value)
          }
          placeholder="Dear me, today I..."
        />

        <div className="journal-footer">

          <span>
            💭 Take your time.
          </span>

          <button
            onClick={analyzeMood}
            disabled={loading}
          >
            {loading
              ? "🧠 Thinking..."
              : "✨ Analyze my mood"}
          </button>

        </div>

      </div>

      {error && (
        <div className="insight-box">

          <strong>
            ⚠️ Something went wrong
          </strong>

          <p>
            {error}
          </p>

        </div>
      )}

      {analysis && (
        <div className="analysis-card">

          <p className="eyebrow">
            EMOTIQ ANALYSIS 🧠
          </p>

          <h2>
            Your Mood Analysis
          </h2>

          <div className="analysis-mood">

            <span>
              🧠
            </span>

            <div>
              <small>
                Overall mood
              </small>

              <strong>
                {analysis.mood}
              </strong>
            </div>

            <div className="score">
              {analysis.moodScore}/10
            </div>

          </div>

          <h3>
            Emotions
          </h3>

          {analysis.emotions &&
            analysis.emotions.map((emotion) => (

              <div
                className="analysis-emotion"
                key={emotion.name}
              >

                <span>
                  {emotion.name}
                </span>

                <div className="analysis-progress">

                  <div
                    style={{
                      width: `${emotion.intensity * 10}%`
                    }}
                  />

                </div>

                <strong>
                  {emotion.intensity}/10
                </strong>

              </div>

            ))}

          <h3>
            Themes
          </h3>

          <div className="themes">

            {analysis.themes &&
              analysis.themes.map((theme) => (

                <span key={theme}>
                  {theme}
                </span>

              ))}

          </div>

          <div className="insight-box">

            <strong>
              💡 Insight
            </strong>

            <p>
              {analysis.insight}
            </p>

          </div>

        </div>
      )}

    </div>
  );
}

export default Journal;