# AI Buddy Matching Feature

## Overview
The AI Buddy Matching feature uses OpenAI to create personalized questions and intelligently match people based on their responses!

## How It Works

### 1. Create a Buddy Room
- Go to the home page
- Click "💜 Find Buddy (AI Match)" button
- This creates a room in "buddy" mode (not trivia mode)

### 2. Players Join
- Players scan QR code or enter room code
- When entering their name, they also enter their interests (this is used by AI!)

### 3. AI Generates Questions
- When host starts the game, AI analyzes everyone's interests
- AI creates 7-15 personalized matching questions
- Loading screen shows "AI Creating Questions..."
- Questions are tailored to help find compatible matches

### 4. Players Answer
- Players answer the AI-generated questions
- No right/wrong answers - just preferences!
- Display shows progress

### 5. AI Matches People
- After all questions, AI analyzes responses
- Loading screen shows "AI is Matching..."
- AI finds the best compatible pairs
- Each person gets matched with their best buddy

### 6. Results Display
- **Player View**: Shows your match, compatibility score, and shared interests
- **Display View**: Shows all matches with compatibility scores and interests

## Setup

1. Get an OpenAI API key from https://platform.openai.com/
2. Create a `.env.local` file in the project root:
   ```
   OPENAI_API_KEY=your_api_key_here
   ```
3. Restart the server

## Features

✨ **AI Question Generation**
- Generates 7-15 questions based on group interests
- Questions about study habits, preferences, personality
- Optimizes for finding compatible pairs

🤖 **Smart Matching**
- Analyzes all responses
- Calculates compatibility scores
- Ensures each person gets exactly one match
- Identifies shared interests

📊 **Beautiful Results**
- Real-time loading screens
- Shows compatibility percentage
- Lists shared interests for each match
- Synchronized display for everyone

## Mode Differences

| Feature | Trivia Mode | Buddy Mode |
|---------|-------------|------------|
| Questions | Pre-defined trivia | AI-generated matching questions |
| Scoring | Points for correct answers | No scoring |
| End Result | Leaderboard | Buddy matches |
| AI Usage | None | Full AI for questions & matching |
