# Daily Check-In Garden

A calm end-of-day journaling experience that helps users close the day with a short reflection, mood check-in, and optional AI-generated insight.

## Overview

Daily Check-In Garden was built as a quiet digital ritual rather than a productivity app. The goal is to create a lightweight space where users can write a few lines, record how they feel, revisit previous entries, and receive gentle reflections without overwhelming the experience.

## Highlights

- End-of-day writing flow with mood-based interaction
- AI reflection and weekly report generation
- Calendar and archive views for past entries
- Garden-themed interface and immersive visual treatment
- PIN lock, onboarding, reminders, and settings support
- Local persistence for sessions and reports
- Backend integration for secure AI requests

## Tech Stack

- React
- TypeScript
- Vite
- Framer Motion
- Express
- SQLite
- Gemini API

## Project Structure

```text
daily-checkin/
  public/
  server/
  src/
  README.md
  package.json
```

## Running Locally

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd server
npm install
npm start
```

Frontend default port: `5175`  
Backend default port: `3001`

## Environment Variables

The backend expects a `.env` file for the Gemini API key and related configuration. Keep sensitive values out of version control.

## What This Project Demonstrates

- turning a personal product idea into a working full-stack application
- combining interface design, API integration, and local data storage
- designing for tone, emotional UX, and product identity
- iterating through meaningful feature development over time

## Development Notes

This project already shows a visible development history, including performance improvements, AI cost optimizations, and feature additions such as persistence, stats, and shop mechanics. That makes it one of the strongest portfolio pieces in this workspace.

## Suggested Repository Name

`daily-checkin-garden`
