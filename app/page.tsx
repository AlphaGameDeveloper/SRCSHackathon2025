'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { metadata } from './layout';

export default function Home() {
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const createRoom = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/rooms', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'trivia' })
      });
      const data = await response.json();
      router.push(`/display/${data.room.code}`);
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room');
    }
    setLoading(false);
  };

  const createBuddyRoom = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/rooms', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'buddy' })
      });
      const data = await response.json();
      router.push(`/display/${data.room.code}`);
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room');
    }
    setLoading(false);
  };

  const joinRoom = () => {
    if (roomCode.trim()) {
      router.push(`/player/${roomCode}/requestName`);
    } else {
      alert('Please enter a room code');
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
            StudyOrBuddy
          </h1>
          <p className="text-purple-200 text-lg">Connect through shared interests</p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl space-y-6">
          <button
            onClick={createRoom}
            disabled={loading}
            className="w-full bg-linear-to-r from-pink-500 to-purple-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50"
          >
            {loading ? 'Creating...' : '🎮 Host Trivia Game (AI)'}
          </button>

          <button
            onClick={createBuddyRoom}
            disabled={loading}
            className="w-full bg-linear-to-r from-purple-500 to-blue-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-purple-600 hover:to-blue-600 transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50"
          >
            {loading ? 'Creating...' : '💜 Find Buddy (AI Match)'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-purple-900/50 text-purple-200 rounded-full">or join as player</span>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent"
              maxLength={6}
            />
            <button
              onClick={joinRoom}
              disabled={!roomCode.trim()}
              className="w-full bg-white/20 hover:bg-white/30 text-white py-3 px-6 rounded-xl font-semibold transition-all border border-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              📱 Join Game
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-purple-900/50 text-purple-200 rounded-full">or try</span>
            </div>
          </div>

          <button
            onClick={() => router.push('/study')}
            className="w-full bg-white/10 hover:bg-white/20 text-white py-3 px-6 rounded-xl font-semibold transition-all border border-white/20"
          >
            📚 Study Mode - Find a Tutor
          </button>
        </div>

        <div className="text-center text-purple-200 text-sm">
          <p>AI creates personalized questions based on your interests!</p>
          <p className="mt-1">Find compatible people or compete in trivia!</p>
        </div>

      </div>
    </div>
  );
}