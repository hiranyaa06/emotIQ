# emotIQ

emotIQ is a personal mood and journaling application that helps users understand patterns in how they are feeling over time.

The basic idea is simple: a user writes a journal entry, Gemini analyzes the entry and extracts the overall mood, emotions, themes, and a short insight. The analysis is then stored in the user's own Firestore account and used to build a mood dashboard.

I built emotIQ as a way to combine journaling, AI-based text analysis, and a simple visual dashboard into one application.

## What it does

A user can:

- Create an account and sign in using Firebase Authentication
- Write a private journal entry
- Get an AI-generated mood analysis using Gemini
- See the detected mood, mood score, emotions, themes, and insight
- Store journal entries securely in Cloud Firestore
- View previous entries and mood patterns through the dashboard

The main feature beyond basic journaling is the Mood Dashboard. Instead of treating every journal entry separately, emotIQ uses the stored entries to show how a user's mood and emotions change over time.

## How the application works

The application follows this flow:

1. The user signs in using Firebase Authentication.
2. The user writes a journal entry.
3. The frontend sends the entry to the backend.
4. The backend sends the text to the Gemini API for analysis.
5. Gemini returns structured information about the entry.
6. The frontend saves the analysis to the authenticated user's Firestore collection.
7. The dashboard reads the user's previous entries and calculates mood trends and emotional patterns.

The application does not try to diagnose mental health conditions. The AI output is intended only as a reflection and summary of the text provided by the user.

##  Tech Stack

# Frontend
React
Vite
JavaScript
CSS
Firebase Authentication
Firebase Firestore

# Backend
Node.js
Express
Google Gemini API
CORS
dotenv

# Deployment
Vercel for the current public demo deployment
Google Cloud / Firebase services for the application infrastructure


**Important:** I deliberately wrote **"current public demo uses Vercel"** rather than pretending it is Cloud Run. That's technically honest, and we can separately handle the Cloud Run requirement in the submission strategy. I am pushed to this circumstance because i, participation in the APAC ideathon, havent gotten any credits to activate my billing account to my registered mail id. 
