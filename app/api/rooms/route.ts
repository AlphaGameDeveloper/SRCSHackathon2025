// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { Room, Question } from '@/app/models/Room';
import { saveRoom, getAllRooms } from '@/app/lib/storage';

const sampleQuestions: Question[] = [
  {
    id: '1',
    text: 'What type of activities do you enjoy most?',
    options: ['Outdoor Adventures', 'Creative Arts', 'Gaming', 'Reading & Learning'],
    correctAnswer: -1,
    interest: 'activities',
  },
  {
    id: '2',
    text: 'Pick your ideal weekend:',
    options: ['Concert or Festival', 'Hiking or Sports', 'Movie Marathon', 'Cooking or Baking'],
    correctAnswer: -1,
    interest: 'weekend',
  },
  {
    id: '3',
    text: 'What kind of music gets you moving?',
    options: ['Pop & Dance', 'Rock & Alternative', 'Hip-Hop & R&B', 'Electronic & EDM'],
    correctAnswer: -1,
    interest: 'music',
  },
  {
    id: '4',
    text: 'Your favorite way to socialize?',
    options: ['Large Parties', 'Small Gatherings', 'Online Gaming', 'Coffee Chats'],
    correctAnswer: -1,
    interest: 'social',
  },
  {
    id: '5',
    text: 'What sparks your curiosity?',
    options: ['Science & Tech', 'Art & Design', 'History & Culture', 'Nature & Animals'],
    correctAnswer: -1,
    interest: 'curiosity',
  },
];

export async function POST(request: Request) {
  const body = await request.json();
  const mode = body.mode || 'trivia'; // 'trivia' or 'buddy'
  
  const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  console.log(`🆕 Creating new room with code: ${roomCode}, mode: ${mode}`);
  
  const room: Room = {
    id: uuidv4(),
    name: `Room ${roomCode}`,
    code: roomCode,
    mode: mode as 'trivia' | 'buddy',
    users: [],
    questions: mode === 'buddy' ? [] : sampleQuestions, // Empty questions for buddy mode (AI will generate)
    currentQuestionIndex: 0,
    isActive: false,
    displayConnected: false,
    createdAt: new Date(),
  };

  // Save to JSON storage
  saveRoom(room);
  console.log(`✅ Room stored with code: ${roomCode}, mode: ${mode}`);

  return NextResponse.json({ room });
}

export async function GET() {
  const allRooms = getAllRooms();
  
  return NextResponse.json({ 
    rooms: allRooms.map(room => ({
      ...room,
      userCount: room.users.length,
    }))
  });
}
