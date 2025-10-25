import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  // openrouter
  baseURL: 'https://openrouter.ai/api/v1',
});

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer?: number; // Optional for buddy mode
}

export interface TriviaQuestion extends Question {
  correctAnswer: number; // Required for trivia mode
}

export interface MatchResult {
  userId: string;
  userName: string;
  partnerId: string;
  partnerName: string;
  score: number;
  sharedInterests: string[];
}

export async function generateTriviaQuestions(
  userInterests: Array<{ userId: string; userName: string; interests: string }>
): Promise<TriviaQuestion[]> {
  const interestsContext = userInterests
    .map((u) => `${u.userName}: ${u.interests}`)
    .join('\n');

  const prompt = `You are creating fun trivia questions for a game. Based on the following users and their interests, generate 10-15 engaging trivia questions that relate to their interests.

Users and their interests:
${interestsContext}

Requirements:
- Generate between 10-15 questions
- Questions should be fun, challenging trivia questions
- Mix difficulty levels (some easy, some hard)
- Each question must have exactly 4 options
- Clearly indicate which option (0-3) is the correct answer
- Make questions relevant to the group's interests when possible

Return ONLY a JSON array of questions in this exact format:
[
  {
    "id": "q1",
    "text": "Question text here?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
    "correctAnswer": 2
  }
]`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating trivia questions. You always respond with valid JSON only, no additional text.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content returned from OpenAI');
    }

    let parsed = JSON.parse(content);
    
    if (parsed.questions && Array.isArray(parsed.questions)) {
      parsed = parsed.questions;
    } else if (!Array.isArray(parsed)) {
      const keys = Object.keys(parsed);
      const arrayKey = keys.find(key => Array.isArray(parsed[key]));
      if (arrayKey) {
        parsed = parsed[arrayKey];
      } else {
        throw new Error('Invalid response format from OpenAI');
      }
    }

    const questions = parsed.slice(0, 15);
    if (questions.length < 10) {
      throw new Error('Not enough questions generated');
    }

    return questions;
  } catch (error) {
    console.error('Error generating trivia questions:', error);
    throw error;
  }
}

export async function generateMatchingQuestions(
  userResponses: Array<{ userId: string; userName: string; interests: string }>
): Promise<Question[]> {
  const interestsContext = userResponses
    .map((u) => `${u.userName}: ${u.interests}`)
    .join('\n');

  const prompt = `You are creating personalized matching questions for a friend matching system. Based on the following users and their interests, generate 7-15 multiple choice questions that will help match compatible people together.

Users and their interests:
${interestsContext}

Requirements:
- Generate between 7-15 questions (choose the optimal number based on the diversity of interests)
- Questions should be about study habits, learning preferences, availability, personality traits, and shared interests
- Each question must have exactly 4 options
- Make questions specific and relevant to help find compatible study partners
- Questions should be clear and easy to answer quickly

Return ONLY a JSON array of questions in this exact format:
[
  {
    "id": "q1",
    "text": "Question text here?",
    "options": ["Option 1", "Option 2", "Option 3", "Option 4"]
  }
]`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'anthropic/claude-3.5-sonnet',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating matching questions. You always respond with valid JSON only, no additional text.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content returned from OpenAI');
    }

    // Parse the response - it might be wrapped in an object
    let parsed = JSON.parse(content);
    
    // If it's wrapped in an object with a "questions" key, extract it
    if (parsed.questions && Array.isArray(parsed.questions)) {
      parsed = parsed.questions;
    } else if (!Array.isArray(parsed)) {
      // If it's an object but not an array, try to find the array
      const keys = Object.keys(parsed);
      const arrayKey = keys.find(key => Array.isArray(parsed[key]));
      if (arrayKey) {
        parsed = parsed[arrayKey];
      } else {
        throw new Error('Invalid response format from OpenAI');
      }
    }

    // Validate and ensure we have 7-15 questions
    const questions = parsed.slice(0, 15);
    if (questions.length < 7) {
      throw new Error('Not enough questions generated');
    }

    return questions;
  } catch (error) {
    console.error('Error generating questions:', error);
    throw error;
  }
}

export async function matchUsers(
  responses: Array<{
    userId: string;
    userName: string;
    answers: Record<string, number>;
    interests: string;
  }>
): Promise<MatchResult[]> {
  // Calculate compatibility scores between all pairs
  const scores: Array<{
    user1: { id: string; name: string };
    user2: { id: string; name: string };
    score: number;
  }> = [];

  for (let i = 0; i < responses.length; i++) {
    for (let j = i + 1; j < responses.length; j++) {
      const user1 = responses[i];
      const user2 = responses[j];

      // Calculate similarity score
      let matchingAnswers = 0;
      let totalQuestions = 0;

      const questionIds = Object.keys(user1.answers);
      questionIds.forEach((qId) => {
        if (user2.answers[qId] !== undefined) {
          totalQuestions++;
          if (user1.answers[qId] === user2.answers[qId]) {
            matchingAnswers++;
          }
        }
      });

      const score = totalQuestions > 0 ? (matchingAnswers / totalQuestions) * 100 : 0;

      scores.push({
        user1: { id: user1.userId, name: user1.userName },
        user2: { id: user2.userId, name: user2.userName },
        score,
      });
    }
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Use AI to analyze and create final matches with explanations
  const matchPrompt = `You are matching study buddies based on their compatibility scores and interests. Here's the data:

Users and interests:
${responses.map((r) => `${r.userName} (${r.userId}): ${r.interests}`).join('\n')}

Compatibility scores (0-100):
${scores.map((s) => `${s.user1.name} & ${s.user2.name}: ${s.score.toFixed(1)}%`).join('\n')}

Create the best possible matches ensuring:
1. Each person gets exactly one match
2. Maximize overall compatibility
3. Identify 2-3 shared interests for each pair

Return ONLY a JSON array of matches in this exact format:
[
  {
    "userId": "user_id_1",
    "userName": "name_1",
    "partnerId": "user_id_2",
    "partnerName": "name_2",
    "score": 85.5,
    "sharedInterests": ["interest1", "interest2"]
  }
]`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert matchmaker. You always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: matchPrompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content returned from OpenAI');
    }

    let parsed = JSON.parse(content);
    
    // Handle wrapped response
    if (parsed.matches && Array.isArray(parsed.matches)) {
      parsed = parsed.matches;
    } else if (!Array.isArray(parsed)) {
      const keys = Object.keys(parsed);
      const arrayKey = keys.find(key => Array.isArray(parsed[key]));
      if (arrayKey) {
        parsed = parsed[arrayKey];
      }
    }

    return parsed;
  } catch (error) {
    console.error('Error matching users:', error);
    // Fallback to simple greedy matching
    return greedyMatch(responses, scores);
  }
}

function greedyMatch(
  responses: Array<{
    userId: string;
    userName: string;
    answers: Record<string, number>;
    interests: string;
  }>,
  scores: Array<{
    user1: { id: string; name: string };
    user2: { id: string; name: string };
    score: number;
  }>
): MatchResult[] {
  const matches: MatchResult[] = [];
  const matched = new Set<string>();

  // Greedy matching: take highest score pairs first
  for (const score of scores) {
    if (!matched.has(score.user1.id) && !matched.has(score.user2.id)) {
      matches.push({
        userId: score.user1.id,
        userName: score.user1.name,
        partnerId: score.user2.id,
        partnerName: score.user2.name,
        score: score.score,
        sharedInterests: ['studying', 'learning'],
      });
      matches.push({
        userId: score.user2.id,
        userName: score.user2.name,
        partnerId: score.user1.id,
        partnerName: score.user1.name,
        score: score.score,
        sharedInterests: ['studying', 'learning'],
      });
      matched.add(score.user1.id);
      matched.add(score.user2.id);
    }
  }

  return matches;
}
