// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Room } from '@/app/models/Room';

const STORAGE_PATH = join(process.cwd(), 'data', 'rooms.json');

interface StorageData {
  rooms: { [code: string]: Room };
}

// Ensure data directory exists
function ensureDataDirectory() {
  const dataDir = join(process.cwd(), 'data');
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }
}

// Read from JSON file
export function readRooms(): Map<string, Room> {
  console.log('📖 Reading rooms from storage...');
  ensureDataDirectory();
  
  if (!existsSync(STORAGE_PATH)) {
    console.log('📝 No storage file found, creating new one');
    writeRooms(new Map());
    return new Map();
  }

  try {
    const data = readFileSync(STORAGE_PATH, 'utf-8');
    const parsed: StorageData = JSON.parse(data);
    const roomsMap = new Map<string, Room>();
    
    // Convert dates back from strings
    Object.entries(parsed.rooms).forEach(([code, room]) => {
      roomsMap.set(code, {
        ...room,
        createdAt: new Date(room.createdAt),
      });
    });
    
    console.log(`✅ Loaded ${roomsMap.size} rooms from storage`);
    return roomsMap;
  } catch (error) {
    console.error('❌ Error reading storage:', error);
    return new Map();
  }
}

// Write to JSON file
export function writeRooms(rooms: Map<string, Room>): void {
  console.log(`💾 Writing ${rooms.size} rooms to storage...`);
  ensureDataDirectory();
  
  try {
    const roomsObject: { [code: string]: Room } = {};
    rooms.forEach((room, code) => {
      roomsObject[code] = room;
    });
    
    const data: StorageData = { rooms: roomsObject };
    writeFileSync(STORAGE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    console.log('✅ Storage updated successfully');
  } catch (error) {
    console.error('❌ Error writing storage:', error);
  }
}

// Get a single room
export function getRoom(code: string): Room | undefined {
  const rooms = readRooms();
  return rooms.get(code);
}

// Save a single room
export function saveRoom(room: Room): void {
  const rooms = readRooms();
  rooms.set(room.code, room);
  writeRooms(rooms);
}

// Delete a room
export function deleteRoom(code: string): void {
  const rooms = readRooms();
  rooms.delete(code);
  writeRooms(rooms);
}

// Get all rooms
export function getAllRooms(): Room[] {
  const rooms = readRooms();
  return Array.from(rooms.values());
}
