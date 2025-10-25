// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { User } from "./User";

export interface Question {
    id: string;
    text: string;
    options: string[];
    correctAnswer?: number;
    interest?: string;
}

export interface Room {
    id: string;
    name: string;
    code: string;
    mode?: 'trivia' | 'buddy';
    users: User[];
    questions: Question[];
    currentQuestionIndex: number;
    isActive: boolean;
    displayConnected: boolean;
    createdAt: Date;
}