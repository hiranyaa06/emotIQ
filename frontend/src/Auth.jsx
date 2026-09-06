import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";
import { auth } from "./firebase";
import "./Auth.css";

function Auth({ onLogin }) {
  const [isSignup, setIsSignup] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let result;

      if (isSignup) {
        result = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
      } else {
        result = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
      }

      console.log("Firebase authentication successful.");

      onLogin(result.user);

    } catch (error) {
      console.error("Firebase authentication error:", error);

      switch (error.code) {
        case "auth/email-already-in-use":
          setError(
            "This email already has an account. Try signing in instead."
          );
          break;

        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setError("Password must contain at least 6 characters.");
          break;

        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setError("Incorrect email or password.");
          break;

        case "auth/operation-not-allowed":
          setError(
            "Email/password sign-in is not enabled in Firebase. Please enable it in Authentication → Sign-in method."
          );
          break;

        case "auth/network-request-failed":
          setError(
            "Network error. Please check your internet connection and try again."
          );
          break;

        case "auth/api-key-not-valid":
        case "auth/invalid-api-key":
          setError(
            "Firebase configuration is invalid. Please check firebase.js."
          );
          break;

        default:
          setError(
            error.message || "Firebase authentication failed."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsSignup((current) => !current);
    setError("");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-header">
          <div className="auth-logo">🧠</div>

          <p className="eyebrow">
            YOUR PERSONAL MOOD SPACE ✨
          </p>

          <h1>Welcome to emotIQ</h1>

          <p>
            Understand your feelings.
            <br />
            Discover your patterns.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="auth-field">
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="At least 6 characters"
              autoComplete={
                isSignup
                  ? "new-password"
                  : "current-password"
              }
              disabled={loading}
            />
          </div>

          {error && (
            <div className="auth-error">
              ⚠️ {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "🧠 Connecting..."
              : isSignup
              ? "✨ Create my account"
              : "🔐 Sign in"}
          </button>

        </form>

        <div className="auth-switch">

          <span>
            {isSignup
              ? "Already have an account?"
              : "New to emotIQ?"}
          </span>

          <button
            type="button"
            onClick={switchMode}
            disabled={loading}
          >
            {isSignup
              ? "Sign in"
              : "Create account"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default Auth;