// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

export interface Tutor {
  id: string;
  name: string;
  avatar: string;
  subjects: string[];
  level: string[];
  style: string[];
  availability: string;
  rating: number;
  price: string;
}

export const tutors: Tutor[] = [
  {
    id: '1',
    name: 'Dr. Sarah Chen',
    avatar: '👩‍🔬',
    subjects: ['Math', 'Physics'],
    level: ['High School', 'College'],
    style: ['Structured', 'Practice-focused'],
    availability: 'Weekday Evenings',
    rating: 4.9,
    price: '$40/hr'
  },
  {
    id: '2',
    name: 'Prof. Marcus Williams',
    avatar: '👨‍🏫',
    subjects: ['Math', 'Computer Science'],
    level: ['College', 'Graduate'],
    style: ['Conceptual', 'Project-based'],
    availability: 'Weekends',
    rating: 4.8,
    price: '$50/hr'
  },
  {
    id: '3',
    name: 'Emma Rodriguez',
    avatar: '👩‍💻',
    subjects: ['Computer Science', 'Web Development'],
    level: ['High School', 'College'],
    style: ['Hands-on', 'Practice-focused'],
    availability: 'Flexible',
    rating: 4.9,
    price: '$35/hr'
  },
  {
    id: '4',
    name: 'Dr. James Mitchell',
    avatar: '👨‍🔬',
    subjects: ['Chemistry', 'Biology'],
    level: ['High School', 'College'],
    style: ['Visual', 'Structured'],
    availability: 'Weekday Afternoons',
    rating: 4.7,
    price: '$45/hr'
  },
  {
    id: '5',
    name: 'Aisha Patel',
    avatar: '👩‍🎓',
    subjects: ['English', 'History'],
    level: ['Middle School', 'High School'],
    style: ['Discussion-based', 'Conceptual'],
    availability: 'Evenings',
    rating: 4.8,
    price: '$30/hr'
  },
  {
    id: '6',
    name: 'Carlos Santos',
    avatar: '👨‍🏫',
    subjects: ['Spanish', 'French'],
    level: ['All Levels'],
    style: ['Conversational', 'Hands-on'],
    availability: 'Flexible',
    rating: 4.9,
    price: '$35/hr'
  },
  {
    id: '7',
    name: 'Dr. Lisa Zhang',
    avatar: '👩‍⚕️',
    subjects: ['Biology', 'Anatomy'],
    level: ['College', 'Graduate'],
    style: ['Visual', 'Practice-focused'],
    availability: 'Weekends',
    rating: 4.8,
    price: '$55/hr'
  },
  {
    id: '8',
    name: 'Michael Thompson',
    avatar: '👨‍💼',
    subjects: ['Business', 'Economics'],
    level: ['High School', 'College'],
    style: ['Case-study', 'Discussion-based'],
    availability: 'Weekday Mornings',
    rating: 4.7,
    price: '$40/hr'
  },
  {
    id: '9',
    name: 'Nina Kowalski',
    avatar: '👩‍🎨',
    subjects: ['Art', 'Design'],
    level: ['All Levels'],
    style: ['Creative', 'Project-based'],
    availability: 'Afternoons',
    rating: 4.9,
    price: '$35/hr'
  },
  {
    id: '10',
    name: 'David Kim',
    avatar: '👨‍💻',
    subjects: ['Computer Science', 'Math'],
    level: ['High School', 'College'],
    style: ['Problem-solving', 'Structured'],
    availability: 'Evenings',
    rating: 4.8,
    price: '$38/hr'
  },
  {
    id: '11',
    name: 'Sofia Gonzalez',
    avatar: '👩‍🔬',
    subjects: ['Chemistry', 'Physics'],
    level: ['High School', 'College'],
    style: ['Hands-on', 'Visual'],
    availability: 'Flexible',
    rating: 4.9,
    price: '$42/hr'
  },
  {
    id: '12',
    name: 'Prof. Robert Lee',
    avatar: '👨‍🏫',
    subjects: ['History', 'Political Science'],
    level: ['College', 'Graduate'],
    style: ['Discussion-based', 'Conceptual'],
    availability: 'Weekday Mornings',
    rating: 4.7,
    price: '$48/hr'
  },
  {
    id: '13',
    name: 'Maya Johnson',
    avatar: '👩‍🎓',
    subjects: ['English', 'Writing'],
    level: ['Middle School', 'High School', 'College'],
    style: ['Feedback-focused', 'Discussion-based'],
    availability: 'Flexible',
    rating: 4.8,
    price: '$32/hr'
  },
  {
    id: '14',
    name: 'Dr. Ahmed Hassan',
    avatar: '👨‍⚕️',
    subjects: ['Math', 'Statistics'],
    level: ['College', 'Graduate'],
    style: ['Practice-focused', 'Problem-solving'],
    availability: 'Evenings',
    rating: 4.9,
    price: '$52/hr'
  },
  {
    id: '15',
    name: 'Rachel Green',
    avatar: '👩‍🏫',
    subjects: ['Music', 'Music Theory'],
    level: ['All Levels'],
    style: ['Hands-on', 'Creative'],
    availability: 'Afternoons & Evenings',
    rating: 4.8,
    price: '$36/hr'
  },
  {
    id: '16',
    name: 'Chris Anderson',
    avatar: '👨‍🔧',
    subjects: ['Engineering', 'Physics'],
    level: ['High School', 'College'],
    style: ['Project-based', 'Problem-solving'],
    availability: 'Weekends',
    rating: 4.7,
    price: '$44/hr'
  }
];
