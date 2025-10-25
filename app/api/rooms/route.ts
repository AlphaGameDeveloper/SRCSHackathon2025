// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { Room } from '@/app/models/Room';
import { saveRoom, getAllRooms } from '@/app/lib/storage';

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
    questions: [], // Empty questions for both modes - AI will generate them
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
