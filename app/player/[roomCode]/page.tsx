'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Question } from '@/app/models/Room';
import { User } from '@/app/models/User';

let socket: Socket;

export default function PlayerPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomCode = params.roomCode as string;
  const playerName = searchParams.get('name') || 'Player';
  
  const [joined, setJoined] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [finalUsers, setFinalUsers] = useState<User[]>([]);
  const [myRank, setMyRank] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    console.log('🔌 Initializing Socket.IO connection...');
    
    socket = io({
      path: '/socket.io',
    });

    socket.on('connect', () => {
      console.log('✅ Socket connected! Socket ID:', socket.id);
      console.log(`📤 Emitting joinRoom event - Room: ${roomCode}, Player: ${playerName}`);
      setIsConnected(true);
      socket.emit('joinRoom', { roomCode, playerName });
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Socket connection error:', err);
      setError('Failed to connect to server');
      setIsConnected(false);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('error', (errorMsg: string) => {
      console.error('❌ Error from server:', errorMsg);
      setError(errorMsg);
    });

    socket.on('roomJoined', () => {
      console.log('📥 Received roomJoined event');
      setJoined(true);
      setError(null);
    });

    socket.on('gameStarted', () => {
      console.log('📥 Received gameStarted event');
      setGameStarted(true);
    });

    socket.on('nextQuestion', ({ question }) => {
      console.log('📥 Received nextQuestion event:', question);
      setCurrentQuestion(question);
      setHasAnswered(false);
      setSelectedAnswer(null);
      setStartTime(Date.now());
    });

    socket.on('gameEnded', ({ players }) => {
      console.log('📥 Received gameEnded event. Final scores:', players);
      setGameEnded(true);
      setFinalUsers(players);
      
      const mySocketId = socket.id;
      const rank = players.findIndex((u: User) => u.socketId === mySocketId) + 1;
      setMyRank(rank);
    });

    return () => {
      console.log('🔌 Cleaning up socket connection');
      socket.disconnect();
    };
  }, [roomCode, playerName]);

  const submitAnswer = useCallback((answerIndex: number) => {
    if (hasAnswered) {
      console.log('⚠️ Already answered this question');
      return;
    }
    
    const now = Date.now();
    const timeElapsed = Math.floor((now - startTime) / 1000);
    
    console.log(`📤 Submitting answer - Question: ${currentQuestion?.id}, Answer: ${answerIndex}, Time: ${timeElapsed}s`);
    
    setSelectedAnswer(answerIndex);
    setHasAnswered(true);
    
    socket.emit('submitAnswer', {
      roomCode,
      questionId: currentQuestion?.id,
      answerIndex,
    });
  }, [hasAnswered, startTime, roomCode, currentQuestion?.id]);

  if (!joined) {
    if (error) {
      return (
        <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-3xl font-bold text-white mb-4">Error</h1>
            <p className="text-purple-200 text-lg mb-6">{error}</p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-8 rounded-xl transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-white text-3xl font-bold mb-4">
            {isConnected ? `Joining room ${roomCode}...` : 'Connecting to server...'}
          </div>
          <div className="flex justify-center gap-2">
            <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
          <p className="text-purple-300 mt-6">Player: <span className="font-bold text-white">{playerName}</span></p>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    const myUser = finalUsers.find(u => u.name === playerName);
    
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
            <h1 className="text-5xl font-bold text-white mb-4">Game Over!</h1>
            <div className="text-7xl mb-4">
              {myRank === 1 ? '🥇' : myRank === 2 ? '🥈' : myRank === 3 ? '🥉' : '🎮'}
            </div>
            <div className="text-3xl font-bold text-pink-300 mb-2">
              Rank #{myRank}
            </div>
            <div className="text-5xl font-bold text-white mb-8">
              {myUser?.score || 0} points
            </div>
            <div className="text-purple-200 text-lg">
              Check the display to see your interest matches!
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h1 className="text-4xl font-bold text-white mb-4">Welcome, {playerName}!</h1>
            <div className="text-6xl mb-4">👋</div>
            <p className="text-purple-200 text-xl">Waiting for the host to start the game...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-white text-center mb-4">
            {currentQuestion?.text}
          </h2>
          {hasAnswered ? (
            <div className="text-center text-pink-300 text-xl font-semibold py-8">
              ✅ Answer submitted! Waiting for next question...
            </div>
          ) : (
            <div className="space-y-3">
              {currentQuestion?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => submitAnswer(index)}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all transform active:scale-95 ${
                    selectedAnswer === index
                      ? 'bg-pink-500 text-white shadow-lg scale-105'
                      : 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="text-center text-purple-200">
          Answer quickly for more points!
        </div>
      </div>
    </div>
  );
}
