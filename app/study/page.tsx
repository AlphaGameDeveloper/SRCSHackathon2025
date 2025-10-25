'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Question {
  id: string;
  text: string;
  options: string[];
}

const questions: Question[] = [
  {
    id: 'preference',
    text: 'What are you looking for?',
    options: ['1-on-1 Tutoring', 'Study Groups', 'Both Tutors and Study Groups'],
  },
  {
    id: 'subject',
    text: 'What subject do you need help with?',
    options: ['Math', 'Science', 'English', 'History', 'Computer Science', 'Languages'],
  },
  {
    id: 'level',
    text: 'What level are you studying at?',
    options: ['Elementary', 'Middle School', 'High School', 'College', 'Graduate'],
  },
  {
    id: 'style',
    text: 'What learning style works best for you?',
    options: ['Visual (diagrams, videos)', 'Verbal (discussions)', 'Hands-on (practice)', 'Reading/Writing'],
  },
  {
    id: 'pace',
    text: 'What pace do you prefer?',
    options: ['Fast-paced and intensive', 'Moderate and steady', 'Slow and thorough', 'Flexible'],
  },
  {
    id: 'time',
    text: 'When do you prefer to study?',
    options: ['Morning (6am-12pm)', 'Afternoon (12pm-6pm)', 'Evening (6pm-10pm)', 'Late Night (10pm+)'],
  },
];

export default function StudyPage() {
  const router = useRouter();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [name, setName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setShowNameInput(false);
    }
  };

  const handleAnswer = (answer: string) => {
    const newAnswers = { ...answers, [questions[currentQuestion].id]: answer };
    setAnswers(newAnswers);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // All questions answered, navigate to results
      const params = new URLSearchParams({
        name,
        ...newAnswers,
      });
      router.push(`/study/results?${params.toString()}`);
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  if (showNameInput) {
    return (
      <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">📚 Study Mode</h1>
              <p className="text-purple-200 text-lg">Find your perfect tutor match!</p>
            </div>

            <form onSubmit={handleNameSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-white text-lg font-semibold mb-2">
                  What&apos;s your name?
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-white/20 text-white placeholder-purple-300 border-2 border-purple-300/50 focus:border-pink-400 focus:outline-none text-lg"
                  maxLength={30}
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                disabled={!name.trim()}
                className="w-full bg-linear-to-r from-pink-500 to-purple-500 text-white py-4 px-8 rounded-xl font-bold text-xl hover:from-pink-600 hover:to-purple-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Matching
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => router.push('/')}
                className="text-purple-200 hover:text-white transition-colors"
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-linear-to-br from-purple-900 via-purple-700 to-pink-600 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-white mb-2">
              <span className="font-semibold">Question {currentQuestion + 1} of {questions.length}</span>
              <span className="text-purple-200">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-linear-to-r from-pink-400 to-purple-400 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* Question */}
          <h2 className="text-3xl font-bold text-white mb-8 text-center">
            {question.text}
          </h2>

          {/* Options */}
          <div className="space-y-4 mb-6">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className="w-full bg-white/20 hover:bg-white/30 text-white py-4 px-6 rounded-xl font-semibold text-lg transition-all border-2 border-transparent hover:border-pink-400 text-left"
              >
                {option}
              </button>
            ))}
          </div>

          {/* Back Button */}
          {currentQuestion > 0 && (
            <button
              onClick={handleBack}
              className="text-purple-200 hover:text-white transition-colors"
            >
              ← Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
