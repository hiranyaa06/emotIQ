import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";

import "./App.css";
import MoodDashboard from "./MoodDashboard";
import Journal from "./Journal";
import Auth from "./Auth";

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [page, setPage] = useState("dashboard");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setCheckingAuth(false);
    });

    return unsubscribe;
  }, []);

  async function handleLogout() {
    try {
      await signOut(auth);
      setPage("dashboard");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "20px"
        }}
      >
        🧠 Loading emotIQ...
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return (
    <div>
      <nav className="navbar">
        <div className="logo">
          emotIQ 🧠
        </div>

        <div className="nav-buttons">
          <button onClick={() => setPage("dashboard")}>
            📊 Dashboard
          </button>

          <button onClick={() => setPage("journal")}>
            ✍️ Journal
          </button>

          <button onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </nav>

      {page === "dashboard" && (
        <MoodDashboard
          onWriteJournal={() => setPage("journal")}
        />
      )}

      {page === "journal" && (
        <Journal />
      )}
    </div>
  );
}

export default App;