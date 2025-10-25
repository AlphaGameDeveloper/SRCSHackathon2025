'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const createRoom = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/rooms', { method: 'POST' });
      const data = await response.json();
      router.push(`/display/${data.room.code}`);
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room');
    }
    setLoading(false);
  };

  const joinRoom = () => {
    if (roomCode && playerName) {
      router.push(`/player/${roomCode}?name=${encodeURIComponent(playerName)}`);
    } else {
      alert('Please enter both room code and your name');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
            VibeLink
          </h1>
          <p className="text-purple-200 text-lg">Connect through shared interests</p>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl space-y-6">
          <button
            onClick={createRoom}
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 active:scale-95 shadow-lg disabled:opacity-50"
          >
            {loading ? 'Creating...' : '🖥️ Host Game (Display)'}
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
            <input
              type="text"
              placeholder="Your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent"
            />
            <button
              onClick={joinRoom}
              className="w-full bg-white/20 hover:bg-white/30 text-white py-3 px-6 rounded-xl font-semibold transition-all border border-white/30"
            >
              📱 Join Game
            </button>
          </div>
        </div>

        <div className="text-center text-purple-200 text-sm">
          <p>Answer questions and find people with similar interests!</p>
        </div>
      </div>
    </div>
  );
}