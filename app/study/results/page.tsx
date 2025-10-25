'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { tutors, Tutor } from '@/app/data/tutors';
import { studyGroups, StudyGroup } from '@/app/data/studyGroups';
import { useState, useMemo } from 'react';

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | null>(null);

  const name = searchParams.get('name') || 'Student';
  const preference = searchParams.get('preference') || '';
  const subject = searchParams.get('subject') || '';
  const level = searchParams.get('level') || '';
  const style = searchParams.get('style') || '';
  const pace = searchParams.get('pace') || '';
  const time = searchParams.get('time') || '';

  const showTutors = preference.includes('Tutoring') || preference.includes('Both');
  const showGroups = preference.includes('Groups') || preference.includes('Both');

  const matchedTutors = useMemo(() => {
    if (!showTutors) return [];
    
    // Calculate match scores for each tutor
    const scored = tutors.map(tutor => {
      let score = 0;

      // Subject match (most important - 30 points)
      if (tutor.subjects.includes(subject)) score += 30;

      // Level match (25 points)
      if (tutor.levels.includes(level)) score += 25;

      // Learning style match (20 points)
      if (tutor.styles.includes(style)) score += 20;

      // Pace match (15 points)
      if (tutor.pace.includes(pace)) score += 15;

      // Availability match (10 points)
      if (tutor.availability.includes(time)) score += 10;

      return { tutor, score };
    });

    // Sort by score (descending) and take top 5
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [showTutors, subject, level, style, pace, time]);

  const matchedGroups = useMemo(() => {
    if (!showGroups) return [];
    
    // Calculate match scores for each study group
    const scored = studyGroups.map(group => {
      let score = 0;

      // Subject match (most important - 40 points)
      if (group.subject === subject) score += 40;

      // Level match (30 points)
      if (group.level === level) score += 30;

      // Availability match (30 points)
      if (group.meetingTime === time) score += 30;

      return { group, score };
    });

    // Sort by score (descending) and take top 5
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [showGroups, subject, level, time]);

  const getMatchPercentage = (score: number, maxScore: number = 100) => {
    return Math.round((score / maxScore) * 100);
  };

  const handleBookTutor = (tutor: Tutor) => {
    setSelectedTutor(tutor);
  };

  const handleJoinGroup = (group: StudyGroup) => {
    setSelectedGroup(group);
  };

  const handleCloseModal = () => {
    setSelectedTutor(null);
    setSelectedGroup(null);
  };

  if (!showTutors && !showGroups) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center">
        <div className="text-white text-2xl">Loading matches...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-4">
            🎉 Perfect Matches for {name}!
          </h1>
          <p className="text-purple-200 text-xl">
            {showTutors && showGroups && `We found ${matchedTutors.length} tutors and ${matchedGroups.length} study groups`}
            {showTutors && !showGroups && `We found ${matchedTutors.length} tutors who match your preferences`}
            {!showTutors && showGroups && `We found ${matchedGroups.length} study groups that match your preferences`}
          </p>
          <p className="text-purple-300 text-sm mt-2">
            {subject} • {level} • {preference}
          </p>
        </div>

        {/* Tutors Section */}
        {showTutors && matchedTutors.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
              👨‍🏫 Recommended Tutors
            </h2>
            <div className="space-y-4">
              {matchedTutors.map(({ tutor, score }, index) => {
                const matchPercent = getMatchPercentage(score);
                const isTopMatch = index === 0;

                return (
                  <div
                    key={tutor.id}
                className={`bg-white/10 backdrop-blur-lg rounded-2xl p-6 ${
                  isTopMatch ? 'border-4 border-pink-400 shadow-2xl' : 'border-2 border-white/20'
                }`}
              >
                {isTopMatch && (
                  <div className="inline-block bg-pink-500 text-white px-4 py-1 rounded-full text-sm font-bold mb-3">
                    ⭐ Best Match
                  </div>
                )}

                <div className="flex flex-col md:flex-row gap-6">
                  {/* Tutor Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-1">{tutor.name}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 text-lg">⭐ {tutor.rating}</span>
                          <span className="text-purple-200">•</span>
                          <span className="text-pink-300 font-semibold">${tutor.hourlyRate}/hr</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold text-pink-300">{matchPercent}%</div>
                        <div className="text-purple-200 text-sm">Match</div>
                      </div>
                    </div>

                    <p className="text-purple-100 mb-4">{tutor.bio}</p>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <div className="text-purple-300 text-sm font-semibold mb-1">Subjects</div>
                        <div className="flex flex-wrap gap-2">
                          {tutor.subjects.map(s => (
                            <span
                              key={s}
                              className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                                s === subject
                                  ? 'bg-pink-500 text-white'
                                  : 'bg-white/20 text-purple-200'
                              }`}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-purple-300 text-sm font-semibold mb-1">Availability</div>
                        <div className="flex flex-wrap gap-2">
                          {tutor.availability.map(a => (
                            <span
                              key={a}
                              className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                                a === time
                                  ? 'bg-pink-500 text-white'
                                  : 'bg-white/20 text-purple-200'
                              }`}
                            >
                              {a.split(' ')[0]}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBookTutor(tutor)}
                      className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all ${
                        isTopMatch
                          ? 'bg-linear-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      Book Session
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
            </div>
          </div>
        )}

        {/* Study Groups Section */}
        {showGroups && matchedGroups.length > 0 && (
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-2">
              👥 Recommended Study Groups
            </h2>
            <div className="space-y-4">
              {matchedGroups.map(({ group, score }, index) => {
                const matchPercent = getMatchPercentage(score, 100);
                const isTopMatch = index === 0;
                const spotsLeft = group.maxMembers - group.members;

                return (
                  <div
                    key={group.id}
                    className={`bg-white/10 backdrop-blur-lg rounded-2xl p-6 ${
                      isTopMatch ? 'border-4 border-pink-400 shadow-2xl' : 'border-2 border-white/20'
                    }`}
                  >
                    {isTopMatch && (
                      <div className="inline-block bg-pink-500 text-white px-4 py-1 rounded-full text-sm font-bold mb-3">
                        ⭐ Best Match
                      </div>
                    )}

                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-2xl font-bold text-white mb-1">{group.name}</h3>
                            <div className="flex items-center gap-2">
                              <span className="text-purple-200">{group.format}</span>
                              <span className="text-purple-200">•</span>
                              <span className="text-pink-300 font-semibold">
                                {group.members}/{group.maxMembers} members
                              </span>
                              {spotsLeft <= 3 && (
                                <span className="ml-2 bg-yellow-500 text-black px-2 py-1 rounded text-xs font-bold">
                                  Only {spotsLeft} spots left!
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-3xl font-bold text-pink-300">{matchPercent}%</div>
                            <div className="text-purple-200 text-sm">Match</div>
                          </div>
                        </div>

                        <p className="text-purple-100 mb-4">{group.description}</p>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div>
                            <div className="text-purple-300 text-sm font-semibold mb-1">Vibe</div>
                            <div className="text-white font-medium">{group.vibe}</div>
                          </div>
                          <div>
                            <div className="text-purple-300 text-sm font-semibold mb-1">Meets</div>
                            <div className="text-white font-medium">{group.meetingTime.split(' ')[0]}</div>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="text-purple-300 text-sm font-semibold mb-2">Topics Covered</div>
                          <div className="flex flex-wrap gap-2">
                            {group.topics.map(t => (
                              <span
                                key={t}
                                className="px-3 py-1 rounded-lg text-sm font-semibold bg-white/20 text-purple-200"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => handleJoinGroup(group)}
                          className={`w-full py-3 px-6 rounded-xl font-bold text-lg transition-all ${
                            isTopMatch
                              ? 'bg-linear-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600'
                              : 'bg-white/20 text-white hover:bg-white/30'
                          }`}
                        >
                          Join Group
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/study')}
            className="bg-white/20 hover:bg-white/30 text-white py-3 px-8 rounded-xl font-semibold transition-all"
          >
            ← Try Again
          </button>
          <button
            onClick={() => router.push('/')}
            className="bg-white/20 hover:bg-white/30 text-white py-3 px-8 rounded-xl font-semibold transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {selectedTutor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-3xl font-bold text-purple-900 mb-4">
              Book with {selectedTutor.name}
            </h2>
            <p className="text-gray-700 mb-6">
              This is a demo! In a real app, you&apos;d be able to schedule a session, 
              make payment arrangements, and chat with your tutor.
            </p>
            <div className="bg-purple-100 p-4 rounded-xl mb-6">
              <p className="text-purple-900 font-semibold">Session Details:</p>
              <p className="text-gray-700">• Subject: {subject}</p>
              <p className="text-gray-700">• Rate: ${selectedTutor.hourlyRate}/hour</p>
              <p className="text-gray-700">• Rating: ⭐ {selectedTutor.rating}</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleCloseModal}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-6 rounded-xl font-semibold transition-all"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Great choice! In a real app, you'd now schedule with ${selectedTutor.name}! 🎉`);
                  handleCloseModal();
                }}
                className="flex-1 bg-linear-to-r from-pink-500 to-purple-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-pink-600 hover:to-purple-600 transition-all"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Study Group Modal */}
      {selectedGroup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full">
            <h2 className="text-3xl font-bold text-purple-900 mb-4">
              Join {selectedGroup.name}
            </h2>
            <p className="text-gray-700 mb-6">
              This is a demo! In a real app, you&apos;d be able to join the group chat,
              see meeting schedules, and connect with other members.
            </p>
            <div className="bg-purple-100 p-4 rounded-xl mb-6">
              <p className="text-purple-900 font-semibold">Group Details:</p>
              <p className="text-gray-700">• Subject: {selectedGroup.subject}</p>
              <p className="text-gray-700">• Members: {selectedGroup.members}/{selectedGroup.maxMembers}</p>
              <p className="text-gray-700">• Format: {selectedGroup.format}</p>
              <p className="text-gray-700">• Meets: {selectedGroup.meetingTime}</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleCloseModal}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-6 rounded-xl font-semibold transition-all"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Awesome! In a real app, you'd now join ${selectedGroup.name}! 🎉`);
                  handleCloseModal();
                }}
                className="flex-1 bg-linear-to-r from-pink-500 to-purple-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-pink-600 hover:to-purple-600 transition-all"
              >
                Confirm Join
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
