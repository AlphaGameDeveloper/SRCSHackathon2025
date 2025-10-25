// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';
import { User } from './app/models/User';
import { getRoom, saveRoom, readRooms } from './app/lib/storage';

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  console.log('Socket.IO server initialized on path /socket.io');

  io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    socket.on('joinRoom', ({ roomCode, playerName, isDisplay }: { roomCode: string, playerName: string, isDisplay?: boolean }) => {
      console.log(`📥 JOIN ROOM event received - Room: ${roomCode}, Player: ${playerName}, Display: ${isDisplay || false}`);
      
      const room = getRoom(roomCode);
      if (!room) {
        console.log(`❌ Room not found: ${roomCode}`);
        socket.emit('error', 'Room not found');
        return;
      }

      socket.join(roomCode);

      // If it's the display, don't add as a player
      if (isDisplay || playerName === 'Display') {
        console.log(`🖥️  Display connected to room ${roomCode}`);
        socket.emit('roomJoined', { room });
        return;
      }

      // Add as a player
      const player: User = {
        id: socket.id,
        name: playerName,
        score: 0,
        interests: [],
        responses: {},
        socketId: socket.id
      };

      room.users.push(player);
      
      // Save updated room
      saveRoom(room);
      
      console.log(`✅ Player ${playerName} joined room ${roomCode}. Total players: ${room.users.length}`);
      
      io.to(roomCode).emit('playersUpdate', room.users);
      console.log(`📤 Sent playersUpdate to room ${roomCode}`);
      
      socket.emit('roomJoined', { room });
      console.log(`📤 Sent roomJoined to ${playerName}`);
    });    socket.on('startGame', ({ roomCode }: { roomCode: string }) => {
      console.log(`📥 START GAME event received for room: ${roomCode}`);
      
      const room = getRoom(roomCode);
      if (!room) {
        console.log(`❌ Room not found: ${roomCode}`);
        return;
      }

      room.isActive = true;
      room.currentQuestionIndex = 0;
      
      // Save updated room
      saveRoom(room);
      
      console.log(`✅ Game started in room ${roomCode}`);
      console.log(`📤 Sending gameStarted event to room ${roomCode}`);
      
      io.to(roomCode).emit('gameStarted');
      
      console.log(`📤 Sending nextQuestion event to room ${roomCode}`);
      io.to(roomCode).emit('nextQuestion', {
        question: room.questions[0],
        questionNumber: 1,
        totalQuestions: room.questions.length
      });
    });

    socket.on('submitAnswer', ({ roomCode, questionId, answerIndex }: { roomCode: string, questionId: string, answerIndex: number }) => {
      console.log(`📥 SUBMIT ANSWER event - Room: ${roomCode}, Question: ${questionId}, Answer: ${answerIndex}, Player: ${socket.id}`);
      
      const room = getRoom(roomCode);
      if (!room) {
        console.log(`❌ Room not found: ${roomCode}`);
        return;
      }

      const player = room.users.find((p: User) => p.id === socket.id);
      if (!player) {
        console.log(`❌ Player not found: ${socket.id}`);
        return;
      }

      const question = room.questions.find((q) => q.id === questionId);
      if (!question) {
        console.log(`❌ Question not found: ${questionId}`);
        return;
      }

      player.responses[questionId] = answerIndex;
      
      if (answerIndex === question.correctAnswer) {
        player.score += 100;
        console.log(`✅ Correct answer! Player ${player.name} score: ${player.score}`);
      } else {
        console.log(`❌ Wrong answer. Player ${player.name} score: ${player.score}`);
      }

      // Save updated room
      saveRoom(room);

      // Count how many players have answered this question (excluding Display)
      const actualPlayers = room.users.filter((u: User) => u.name !== 'Display');
      const answeredCount = actualPlayers.filter((u: User) => u.responses[questionId] !== undefined).length;
      console.log(`📊 ${answeredCount}/${actualPlayers.length} players have answered question ${questionId}`);

      console.log(`📤 Sending playersUpdate to room ${roomCode}`);
      io.to(roomCode).emit('playersUpdate', room.users);
      
      // Send answer count update to display
      io.to(roomCode).emit('answerSubmitted', { answeredCount, totalPlayers: actualPlayers.length });
    });

    socket.on('nextQuestion', ({ roomCode }: { roomCode: string }) => {
      console.log(`📥 NEXT QUESTION event received for room: ${roomCode}`);
      
      const room = getRoom(roomCode);
      if (!room) {
        console.log(`❌ Room not found: ${roomCode}`);
        return;
      }

      room.currentQuestionIndex++;
      
      if (room.currentQuestionIndex < room.questions.length) {
        console.log(`📤 Sending next question (${room.currentQuestionIndex + 1}/${room.questions.length}) to room ${roomCode}`);
        
        // Save updated room
        saveRoom(room);
        
        io.to(roomCode).emit('nextQuestion', {
          question: room.questions[room.currentQuestionIndex],
          questionNumber: room.currentQuestionIndex + 1,
          totalQuestions: room.questions.length
        });
      } else {
        console.log(`🏁 Game ended in room ${roomCode}`);
        room.isActive = false;
        
        // Save updated room
        saveRoom(room);
        
        // Filter out Display from final players list
        const actualPlayers = room.users.filter((u: User) => u.name !== 'Display');
        
        console.log(`📤 Sending gameEnded event to room ${roomCode}`);
        io.to(roomCode).emit('gameEnded', { 
          players: actualPlayers.sort((a: User, b: User) => b.score - a.score),
          interestMatches: calculateInterestMatches(actualPlayers)
        });
      }
    });

    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
      
      const allRooms = readRooms();
      allRooms.forEach((room) => {
        const userIndex = room.users.findIndex((u: User) => u.socketId === socket.id);
        if (userIndex !== -1) {
          const user = room.users[userIndex];
          room.users.splice(userIndex, 1);
          console.log(`👋 User ${user.name} left room ${room.code}. Remaining: ${room.users.length}`);
          
          // Save updated room
          saveRoom(room);
          
          io.to(room.code).emit('playersUpdate', room.users);
        }
      });
    });
  });

  function calculateInterestMatches(users: User[]): { user1: string; user2: string; commonInterests: string[] }[] {
    const matches: { user1: string; user2: string; commonInterests: string[] }[] = [];
    
    // Filter out any Display entries just in case
    const actualPlayers = users.filter(u => u.name !== 'Display');
    
    for (let i = 0; i < actualPlayers.length; i++) {
      for (let j = i + 1; j < actualPlayers.length; j++) {
        const commonInterests = actualPlayers[i].interests.filter(interest => 
          actualPlayers[j].interests.includes(interest)
        );
        
        if (commonInterests.length >= 2) {
          matches.push({
            user1: actualPlayers[i].name,
            user2: actualPlayers[j].name,
            commonInterests,
          });
        }
      }
    }
    
    return matches.sort((a, b) => b.commonInterests.length - a.commonInterests.length);
  }

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
