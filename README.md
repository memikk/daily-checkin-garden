# Night-Time Calm App

A quiet, warm journal app for the last 30 seconds of your day.

## Setup

### Prerequisites
- Node.js (v18 or higher)
- Google Gemini API key

### Installation

1. **Get a Gemini API key**
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create a new API key
   - Copy the key

2. **Install dependencies**

```bash
# Frontend
npm install

# Backend
cd server
npm install
```

3. **Configure environment**

```bash
# Backend .env is already configured with your API key
# If you need to change it, edit server/.env
```

## Running the App

You need to run **both** frontend and backend:

### Terminal 1: Frontend (Vite)
```bash
npm run dev
```
Frontend runs on: http://localhost:5175

### Terminal 2: Backend (Express + Gemini)
```bash
cd server
npm start
```
Backend runs on: http://localhost:3001

## How It Works

### Daily Flow
1. Open app → "How was your day?"
2. Choose:
   - **"I want to write"** → Write a few lines (500-700 chars)
   - **"I don't want to write"** → Select mood (easy/normal/hard/very hard)
3. Session is saved automatically
4. See quiet end sentence
5. Access "Past days" calendar

### AI Integration
- **Backend only** - API key never exposed to frontend
- **Optional** - AI only runs when you click "Get reflection" or "Get summary"
- **Calm tone** - Strict rules: no therapy language, no motivation, max 80 words
- **Model**: gemini-1.5-flash

### Calendar
- Monthly view of past days
- Subtle dots indicate entries (mood vs writing)
- Click any day to view
- Optional AI reflection/summary per day

## Architecture

```
Frontend (React + Vite)
    ↓ HTTP POST
Backend (Express)
    ↓ API call
Google Gemini API
```

- Frontend: `src/`
- Backend: `server/`
- Storage: localStorage (browser-based)

## Security

✅ API key stored in `server/.env` (gitignored)  
✅ Backend validates requests  
✅ Frontend never sees API key  
✅ CORS enabled only for localhost:5175  

## Troubleshooting

**Backend won't start:**
- Check if port 3001 is available
- Verify `server/.env` has `GEMINI_API_KEY`

**Frontend can't connect to backend:**
- Make sure backend is running on port 3001
- Check browser console for CORS errors

**AI responses are too long/wrong tone:**
- Backend enforces max 80 words
- Tone rules are in `server/gemini.js`
- Responses are validated and cleaned

## Philosophy

This is not a productivity app.  
This is not a tracker.  
This is a quiet companion for the last 30 seconds of your day.

No streaks. No counts. No achievements.  
Just a warm space to close the day.
