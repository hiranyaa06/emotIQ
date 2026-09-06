import { useEffect, useState } from "react";
import "./MoodDashboard.css";

import { auth, db } from "./firebase";

import {
  collection,
  getDocs,
  query,
  orderBy
} from "firebase/firestore";

function MoodDashboard({ onWriteJournal }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEntries();
  }, []);

  async function loadEntries() {
    try {
      const user = auth.currentUser;

      if (!user) {
        setEntries([]);
        setLoading(false);
        return;
      }

      const journalCollection = collection(
        db,
        "users",
        user.uid,
        "journalEntries"
      );

      const journalQuery = query(
        journalCollection,
        orderBy("timestamp", "asc")
      );

      const snapshot = await getDocs(journalQuery);

      const firestoreEntries = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
      }));

      setEntries(firestoreEntries);

      console.log(
        `Loaded ${firestoreEntries.length} journal entries from Firestore.`
      );

    } catch (error) {
      console.error(
        "Unable to load journal entries from Firestore:",
        error
      );

      setEntries([]);

    } finally {
      setLoading(false);
    }
  }

  /*
   * Convert a mood score into a friendly description.
   */
  function getMoodDescription(score) {
    if (score >= 9) return "Amazing";
    if (score >= 8) return "Feeling great";
    if (score >= 7) return "Feeling good";
    if (score >= 5) return "Doing okay";
    if (score >= 3) return "A little low";
    return "Needs some care";
  }

  /*
   * Calculate average mood.
   */
  const averageMood =
    entries.length > 0
      ? (
          entries.reduce(
            (total, entry) =>
              total + Number(entry.moodScore || 0),
            0
          ) / entries.length
        ).toFixed(1)
      : "—";

  /*
   * Find the highest mood score.
   */
  const bestMood =
    entries.length > 0
      ? Math.max(
          ...entries.map((entry) =>
            Number(entry.moodScore || 0)
          )
        )
      : "—";

  /*
   * Latest journal entry.
   */
  const latestEntry =
    entries.length > 0
      ? entries[entries.length - 1]
      : null;

  /*
   * Use the latest 7 journal entries for the chart.
   */
  const recentEntries =
    entries.length > 0
      ? entries.slice(-7)
      : [];

  /*
   * Friendly empty-state chart.
   */
  const demoMoods = [
    { day: "—", score: 0 },
    { day: "—", score: 0 },
    { day: "—", score: 0 },
    { day: "—", score: 0 },
    { day: "—", score: 0 },
    { day: "—", score: 0 },
    { day: "—", score: 0 }
  ];

  /*
   * Build chart data from Firestore entries.
   */
  const chartMoods =
    entries.length > 0
      ? recentEntries.map((entry) => ({
          day: entry.timestamp?.toDate
            ? entry.timestamp
                .toDate()
                .toLocaleDateString("en-US", {
                  weekday: "short"
                })
            : "—",

          score: Number(entry.moodScore || 0)
        }))
      : demoMoods;

  /*
   * Calculate recent mood trend.
   */
  let trendText = "→ Start journaling";

  if (entries.length >= 2) {
    const previous =
      Number(
        entries[entries.length - 2].moodScore || 0
      );

    const current =
      Number(
        entries[entries.length - 1].moodScore || 0
      );

    if (current > previous) {
      trendText = "↗ Improving";
    } else if (current < previous) {
      trendText = "↘ Declining";
    } else {
      trendText = "→ Stable";
    }
  }

  /*
   * Combine emotions from all journal entries.
   */
  const emotionTotals = {};

  entries.forEach((entry) => {
    if (!entry.emotions) return;

    entry.emotions.forEach((emotion) => {
      if (!emotion.name) return;

      if (!emotionTotals[emotion.name]) {
        emotionTotals[emotion.name] = {
          total: 0,
          count: 0
        };
      }

      emotionTotals[emotion.name].total +=
        Number(emotion.intensity || 0);

      emotionTotals[emotion.name].count += 1;
    });
  });

  /*
   * Convert emotion data into percentages.
   */
  const emotionalPatterns = Object.entries(
    emotionTotals
  )
    .map(([name, data]) => ({
      name,
      intensity: Math.round(
        (data.total / data.count) * 10
      )
    }))
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 3);

  /*
   * Empty-state emotions.
   */
  const demoEmotions = [
    {
      name: "No patterns yet",
      intensity: 0,
      emoji: "💭",
      description: "Write your first journal"
    }
  ];

  const displayedEmotions =
    entries.length > 0
      ? emotionalPatterns.map((emotion) => ({
          ...emotion,
          emoji: getEmotionEmoji(emotion.name),
          description:
            emotion.intensity >= 70
              ? "Strongly present"
              : emotion.intensity >= 50
              ? "Frequently present"
              : "Present"
        }))
      : demoEmotions;

  /*
   * Emoji helper for common emotions.
   */
  function getEmotionEmoji(name) {
    const lower = name.toLowerCase();

    if (lower.includes("happ")) return "😊";
    if (lower.includes("joy")) return "😄";
    if (lower.includes("sad")) return "😔";
    if (lower.includes("calm")) return "😌";
    if (lower.includes("stress")) return "😣";
    if (lower.includes("anx")) return "😟";
    if (lower.includes("anger")) return "😠";
    if (lower.includes("excite")) return "🤩";
    if (lower.includes("pride")) return "🥹";
    if (lower.includes("satisf")) return "✨";
    if (lower.includes("motivat")) return "🔥";
    if (lower.includes("fear")) return "😨";
    if (lower.includes("grat")) return "💜";

    return "💭";
  }

  /*
   * Latest AI insight.
   */
  const insight =
    latestEntry?.insight ||
    "Start journaling to discover patterns in your mood and emotions.";

  /*
   * Loading state.
   */
  if (loading) {
    return (
      <div
        style={{
          minHeight: "80vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "20px"
        }}
      >
        🧠 Loading your mood dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* Header */}
      <header className="dashboard-header">

        <div>

          <p className="eyebrow">
            YOUR PERSONAL MOOD SPACE ✨
          </p>

          <h1>
            emotIQ <span>🧠</span>
          </h1>

          <p className="subtitle">
            Understand your feelings. Discover your patterns.
          </p>

        </div>

        <div className="mood-bubble">

          <span>
            {latestEntry
              ? getEmotionEmoji(latestEntry.mood)
              : "😊"}
          </span>

          <div>

            <small>
              {latestEntry
                ? "Latest mood"
                : "Today's mood"}
            </small>

            <strong>
              {latestEntry
                ? latestEntry.mood
                : "No entry yet"}
            </strong>

          </div>

        </div>

      </header>


      {/* Stats */}
      <section className="stats">

        <div className="glass-card stat-card">

          <div className="stat-icon">
            💜
          </div>

          <div>

            <span>
              Average Mood
            </span>

            <strong>
              {averageMood}

              {entries.length > 0 && (
                <span>/10</span>
              )}
            </strong>

          </div>

        </div>


        <div className="glass-card stat-card">

          <div className="stat-icon">
            ✨
          </div>

          <div>

            <span>
              Best Day
            </span>

            <strong>
              {bestMood}

              {entries.length > 0 && (
                <span>/10</span>
              )}
            </strong>

          </div>

        </div>


        <div className="glass-card stat-card">

          <div className="stat-icon">
            📖
          </div>

          <div>

            <span>
              Journal Entries
            </span>

            <strong>
              {entries.length}
            </strong>

          </div>

        </div>

      </section>


      {/* Mood Trend */}
      <section className="glass-card trend-card">

        <div className="section-heading">

          <div>

            <p className="eyebrow">
              {entries.length > 0
                ? "RECENT JOURNALS"
                : "YOUR MOOD JOURNEY"}
            </p>

            <h2>
              📈 Mood Trend
            </h2>

          </div>

          <span className="trend-badge">
            {trendText}
          </span>

        </div>


        <div className="chart">

          <div className="y-axis">

            <span>10</span>
            <span>8</span>
            <span>6</span>
            <span>4</span>
            <span>2</span>

          </div>


          <div className="chart-area">

            <div className="grid-lines">

              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>

            </div>


            <div className="bars">

              {chartMoods.map((mood, index) => (

                <div
                  className="bar-wrapper"
                  key={`${mood.day}-${index}`}
                >

                  <div
                    className="bar"
                    style={{
                      height: `${Math.max(
                        mood.score * 10,
                        entries.length > 0
                          ? 5
                          : 2
                      )}%`
                    }}
                  >

                    {entries.length > 0 && (
                      <span>
                        {mood.score}
                      </span>
                    )}

                  </div>

                  <small>
                    {mood.day}
                  </small>

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>


      {/* Bottom grid */}
      <div className="bottom-grid">


        {/* Emotional Patterns */}
        <section className="glass-card patterns-card">

          <div className="section-heading">

            <div>

              <p className="eyebrow">
                YOUR EMOTIONS
              </p>

              <h2>
                💭 Emotional Patterns
              </h2>

            </div>

          </div>


          {displayedEmotions.map((emotion) => (

            <div
              className="emotion"
              key={emotion.name}
            >

              <div className="emotion-info">

                <span>
                  {emotion.emoji ||
                    getEmotionEmoji(emotion.name)}
                </span>

                <strong>
                  {emotion.name}
                </strong>

                <small>
                  {emotion.description}
                </small>

              </div>


              <div className="progress">

                <div
                  style={{
                    width: `${emotion.intensity}%`
                  }}
                />

              </div>

            </div>

          ))}

        </section>


        {/* AI Insight */}
        <section className="glass-card insight-card">

          <div className="ai-icon">
            ✦
          </div>

          <p className="eyebrow">
            EMOTIQ INSIGHT
          </p>

          <h2>
            🧠 A little something I noticed...
          </h2>

          <p className="insight-text">
            {insight}
          </p>

          <button
            className="journal-button"
            onClick={onWriteJournal}
          >
            ✍️ Write today's journal
          </button>

        </section>

      </div>

    </div>
  );
}

export default MoodDashboard;