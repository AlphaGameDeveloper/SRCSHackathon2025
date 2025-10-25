// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

export interface User {
    id: string;
    name: string;
    interests: string[];
    responses: { [questionId: string]: number };
    score: number;
    socketId?: string;
}