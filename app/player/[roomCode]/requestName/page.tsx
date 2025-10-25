'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function RequestNamePage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const [name, setName] = useState('');
  const [interests, setInterests] = useState('');
  const [roomMode, setRoomMode] = useState<'trivia' | 'buddy' | null>(null);

  useEffect(() => {
    // Fetch room info to determine mode
    fetch(`/api/rooms`)
      .then(res => res.json())
      .then(data => {
        const room = data.rooms?.find((r: any) => r.code === roomCode);
        if (room) {
          setRoomMode(room.mode || 'trivia');
        }
      })
      .catch(err => console.error('Error fetching room:', err));
  }, [roomCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      const params = new URLSearchParams({ name: name.trim() });
      // Always send interests for both modes now
      if (interests.trim()) {
        params.append('interests', interests.trim());
      }
      router.push(`/player/${roomCode}?${params.toString()}`);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">
              {roomMode === 'buddy' ? 'Find Your Buddy! 💜' : 'Join the Game! 🎮'}
            </h1>
            <p className="text-purple-200 text-lg">
              Joining room: <span className="font-mono font-bold text-pink-300">{roomCode}</span>
            </p>
            <p className="text-purple-300 text-sm mt-2">
              {roomMode === 'buddy' 
                ? 'AI will match you with someone compatible!' 
                : 'AI will create trivia questions based on your interests!'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-white text-lg font-semibold mb-2">
                Enter your name:
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-purple-300 border-2 border-purple-300/50 focus:border-pink-400 focus:outline-none text-lg"
                maxLength={20}
                autoFocus
                required
              />
            </div>

            <div>
              <label htmlFor="interests" className="block text-white text-lg font-semibold mb-2">
                Your interests:
              </label>
              <input
                type="text"
                id="interests"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="e.g., gaming, music, sports, coding..."
                className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-purple-300 border-2 border-purple-300/50 focus:border-pink-400 focus:outline-none text-lg"
                maxLength={100}
                required
              />
              <p className="text-purple-300 text-xs mt-1">
                {roomMode === 'buddy' 
                  ? 'AI will use this to create matching questions!' 
                  : 'AI will create trivia questions about your interests!'}
              </p>
            </div>

            <button
              type="submit"
              disabled={!name.trim()}
              className="w-full bg-linear-to-r from-pink-500 to-purple-500 text-white py-4 px-8 rounded-xl font-bold text-xl hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              Join Game
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-purple-200 text-sm">
              Ready to find your vibe? 🎮✨
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
