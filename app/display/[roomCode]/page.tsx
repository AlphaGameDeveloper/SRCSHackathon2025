'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { QRCodeSVG } from 'qrcode.react';
import { Room } from '@/app/models/Room';
import { User } from '@/app/models/User';
import { Question } from '@/app/models/Room';

let socket: Socket;

export default function DisplayPage() {
  const params = useParams();
  const roomCode = params.roomCode as string;
  const [room, setRoom] = useState<Room | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [interestMatches, setInterestMatches] = useState<{ user1: string; user2: string; commonInterests: string[] }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiMatching, setAiMatching] = useState(false);
  const [matches, setMatches] = useState<Array<{ userId: string; userName: string; partnerId: string; partnerName: string; score: number; sharedInterests: string[] }>>([]);
  const [showEveryoneAnswered, setShowEveryoneAnswered] = useState(false);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(0);

  useEffect(() => {
    console.log('🔌 Display: Initializing Socket.IO connection...');
    console.log('📍 Room Code:', roomCode);
    
    socket = io({
      path: '/socket.io',
    });

    socket.on('connect', () => {
      console.log('✅ Display: Socket connected! Socket ID:', socket.id);
      console.log('📤 Display: Emitting joinRoom event as display');
      setIsConnected(true);
      socket.emit('joinRoom', { roomCode, playerName: 'Display', isDisplay: true });
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Display: Socket connection error:', error);
      setError('Failed to connect to server. Please check your connection.');
      setIsConnected(false);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Display: Socket disconnected:', reason);
      setIsConnected(false);
    });

    socket.on('error', (errorMsg: string) => {
      console.error('❌ Display: Error from server:', errorMsg);
      setError(errorMsg);
    });

    socket.on('roomJoined', ({ room: joinedRoom }: { room: Room }) => {
      console.log('📥 Display: Received roomJoined event:', joinedRoom);
      setRoom(joinedRoom);
      // Filter out Display from users list
      const actualPlayers = joinedRoom.users.filter(user => user.name !== 'Display');
      setUsers(actualPlayers);
      setError(null);
    });

    socket.on('playersUpdate', (players: User[]) => {
      console.log('📥 Display: Received playersUpdate event. Player count:', players.length);
      // Filter out Display from users list
      const actualPlayers = players.filter(user => user.name !== 'Display');
      setUsers(actualPlayers);
    });

    socket.on('aiGenerating', () => {
      console.log('📥 Display: Received aiGenerating event');
      setAiGenerating(true);
    });

    socket.on('gameStarted', () => {
      console.log('📥 Display: Received gameStarted event');
      setAiGenerating(false);
      setGameStarted(true);
    });

    socket.on('nextQuestion', ({ question, questionNumber: qNum, totalQuestions: total }: { question: Question; questionNumber: number; totalQuestions: number }) => {
      console.log('📥 Display: Received nextQuestion event:', question);
      setCurrentQuestion(question);
      setAnsweredCount(0);
      setQuestionNumber(qNum);
      setTotalQuestions(total);
      setShowEveryoneAnswered(false);
    });

    socket.on('answerSubmitted', ({ answeredCount: count, totalPlayers }: { answeredCount: number; totalPlayers: number }) => {
      console.log('📥 Display: Received answerSubmitted event. Count:', count, 'Total:', totalPlayers);
      setAnsweredCount(count);
      
      // If everyone has answered, show the "Everyone answered" screen
      if (count === totalPlayers && totalPlayers > 0) {
        console.log('✅ Everyone has answered! Showing completion screen...');
        setShowEveryoneAnswered(true);
        
        // Auto-advance after 1 second
        setTimeout(() => {
          console.log('⏭️ Auto-advancing to next question...');
          socket.emit('nextQuestion', { roomCode });
        }, 1000);
      }
    });

    socket.on('aiMatching', () => {
      console.log('📥 Display: Received aiMatching event');
      setAiMatching(true);
    });

    socket.on('matchesReady', ({ matches: matchResults }: { matches: Array<{ userId: string; userName: string; partnerId: string; partnerName: string; score: number; sharedInterests: string[] }> }) => {
      console.log('📥 Display: Received matchesReady event:', matchResults);
      setAiMatching(false);
      setGameEnded(true);
      setMatches(matchResults);
    });

    socket.on('gameEnded', ({ players: finalUsers, interestMatches: matches }: { 
      players: User[]; 
      interestMatches: { user1: string; user2: string; commonInterests: string[] }[] 
    }) => {
      console.log('📥 Display: Received gameEnded event');
      console.log('Final users:', finalUsers);
      console.log('Interest matches:', matches);
      // Filter out Display from users list
      const actualPlayers = finalUsers.filter(user => user.name !== 'Display');
      setUsers(actualPlayers);
      setGameEnded(true);
      setInterestMatches(matches);
    });

    return () => {
      console.log('🔌 Display: Cleaning up socket connection');
      socket.disconnect();
    };
  }, [roomCode]);

  const startGame = () => {
    console.log('📤 Display: Emitting startGame event');
    socket.emit('startGame', { roomCode });
  };

  const nextQuestion = () => {
    console.log('📤 Display: Emitting nextQuestion event');
    socket.emit('nextQuestion', { roomCode });
  };

  if (!room) {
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
            {isConnected ? 'Connecting to room...' : 'Connecting to server...'}
          </div>
          <div className="flex justify-center gap-2">
            <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
          <p className="text-purple-300 mt-6">Room Code: <span className="font-mono font-bold text-white">{roomCode}</span></p>
        </div>
      </div>
    );
  }

  if (aiMatching) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full text-center">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-16">
            <div className="text-9xl mb-8 animate-pulse">🤖</div>
            <h1 className="text-6xl font-bold text-white mb-6">AI is Matching...</h1>
            <p className="text-purple-200 text-3xl mb-12">Finding the perfect pairs based on responses!</p>
            <div className="flex justify-center gap-4">
              <div className="w-6 h-6 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-6 h-6 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-6 h-6 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (aiGenerating) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-8">
        <div className="max-w-4xl w-full text-center">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-16">
            <div className="text-9xl mb-8 animate-pulse">🤖</div>
            <h1 className="text-6xl font-bold text-white mb-6">AI Creating Questions...</h1>
            <p className="text-purple-200 text-3xl mb-12">
              {room?.mode === 'buddy' 
                ? "Personalizing questions based on everyone's interests!" 
                : "Creating trivia questions tailored to your group!"}
            </p>
            <div className="flex justify-center gap-4">
              <div className="w-6 h-6 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-6 h-6 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-6 h-6 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    // If we have matches (buddy mode), show matches
    if (matches.length > 0) {
      // Group matches into pairs (since each match is stored twice, once for each person)
      const uniquePairs = new Map<string, { user1: string; user2: string; score: number; sharedInterests: string[] }>();
      matches.forEach((match) => {
        const pairKey = [match.userId, match.partnerId].sort().join('-');
        if (!uniquePairs.has(pairKey)) {
          uniquePairs.set(pairKey, {
            user1: match.userName,
            user2: match.partnerName,
            score: match.score,
            sharedInterests: match.sharedInterests,
          });
        }
      });

      return (
        <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 p-8">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-7xl font-bold text-white text-center mb-4">Perfect Matches! 🎉</h1>
            <p className="text-purple-200 text-2xl text-center mb-12">AI has found your study buddy matches!</p>
            
            <div className="grid md:grid-cols-2 gap-6">
              {Array.from(uniquePairs.values()).map((pair, index) => (
                <div key={index} className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
                  <div className="text-6xl text-center mb-6">💜</div>
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-white mb-2">
                      {pair.user1}
                    </div>
                    <div className="text-2xl text-pink-300 mb-2">×</div>
                    <div className="text-3xl font-bold text-white mb-4">
                      {pair.user2}
                    </div>
                    <div className="text-2xl font-semibold text-purple-200">
                      {pair.score.toFixed(0)}% Match
                    </div>
                  </div>
                  <div className="bg-white/20 rounded-xl p-4">
                    <p className="text-white font-semibold mb-3 text-center">Shared Interests</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {pair.sharedInterests.map((interest, idx) => (
                        <span
                          key={idx}
                          className="bg-pink-500/30 text-pink-100 px-3 py-1 rounded-full text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // Trivia mode - show leaderboard
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-6xl font-bold text-white text-center mb-12">Game Over!</h1>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              <h2 className="text-3xl font-bold text-white mb-6">🏆 Leaderboard</h2>
              <div className="space-y-4">
                {users.map((user, index) => (
                  <div key={user.id} className="bg-white/20 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`text-3xl font-bold ${index === 0 ? 'text-yellow-300' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-orange-300' : 'text-white'}`}>
                        #{index + 1}
                      </div>
                      <div className="text-white font-semibold text-xl">{user.name}</div>
                    </div>
                    <div className="text-pink-300 font-bold text-2xl">{user.score}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              <h2 className="text-3xl font-bold text-white mb-6">💫 Interest Matches</h2>
              {interestMatches.length > 0 ? (
                <div className="space-y-4">
                  {interestMatches.map((match, index) => (
                    <div key={index} className="bg-white/20 rounded-xl p-4">
                      <div className="text-white font-semibold mb-2">
                        {match.user1} 💜 {match.user2}
                      </div>
                      <div className="text-purple-200 text-sm">
                        {match.commonInterests.length} shared interest{match.commonInterests.length > 1 ? 's' : ''}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-purple-200 text-center py-8">
                  No strong matches found yet. Play more rounds!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!gameStarted) {
    // Get the current URL for the QR code
    const joinUrl = typeof window !== 'undefined' 
      ? `${window.location.protocol}//${window.location.host}/player/${roomCode}/requestName`
      : '';

    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex flex-col items-center justify-center p-8">
        <div className="text-center mb-8">
          <h1 className="text-7xl font-bold text-white mb-4">VibeLink</h1>
          <div className="text-5xl font-mono font-bold text-pink-300 bg-white/20 backdrop-blur-lg rounded-2xl px-12 py-6 inline-block">
            {roomCode}
          </div>
        </div>

        <div className="flex gap-8 mb-8 max-w-6xl w-full">
          {/* QR Code Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shrink-0">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">Scan to Join</h2>
            <div className="bg-white p-4 rounded-xl">
              {joinUrl && (
                <QRCodeSVG 
                  value={joinUrl}
                  size={200}
                  level="H"
                />
              )}
            </div>
            <p className="text-purple-200 text-center mt-4 text-sm">
              Or visit:<br />
              <span className="font-mono text-pink-300">{typeof window !== 'undefined' ? window.location.host : ''}</span>
            </p>
          </div>

          {/* Players Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 flex-1">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">Players ({users.length})</h2>
            <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {users.map(user => (
                <div key={user.id} className="bg-white/20 rounded-xl p-4 text-white font-semibold text-lg text-center">
                  {user.name}
                </div>
              ))}
              {users.length === 0 && (
                <div className="col-span-2 text-purple-200 text-center py-8">
                  Waiting for players to join...
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={startGame}
          disabled={users.length === 0}
          className="bg-linear-to-r from-pink-500 to-purple-500 text-white py-6 px-12 rounded-2xl font-bold text-2xl hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Start Game
        </button>

        <div className="mt-6 text-purple-200 text-center">
          <p className="text-lg">Scan the QR code or enter room code: <span className="font-bold text-pink-300 text-2xl">{roomCode}</span></p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 p-8">
      <div className="max-w-6xl mx-auto">
        {showEveryoneAnswered ? (
          // Everyone answered screen
          <div className="flex items-center justify-center min-h-[80vh]">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-16 text-center">
              <div className="text-9xl mb-6">✅</div>
              <h1 className="text-6xl font-bold text-white mb-4">Everyone Answered!</h1>
              <p className="text-purple-200 text-2xl">Moving to next question...</p>
            </div>
          </div>
        ) : (
          // Normal question display
          <>
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 mb-8">
              <div className="text-white text-xl mb-6 text-center">
                Question {questionNumber} of {totalQuestions}
              </div>
              <h2 className="text-5xl font-bold text-white text-center mb-12">
                {currentQuestion?.text}
              </h2>
              <div className="grid grid-cols-2 gap-6">
                {currentQuestion?.options.map((option, index) => (
                  <div
                    key={index}
                    className="bg-white/20 rounded-2xl p-8 text-white font-bold text-2xl text-center border-4 border-white/30"
                  >
                    {option}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <div className="bg-white/20 backdrop-blur-lg rounded-xl px-6 py-4 text-white font-semibold text-xl">
                {answeredCount} / {users.length} answered
              </div>
              <button
                onClick={nextQuestion}
                className="bg-linear-to-r from-pink-500 to-purple-500 text-white py-4 px-8 rounded-xl font-bold text-xl hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg"
              >
                Next Question →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
