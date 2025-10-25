// Copyright (c) 2025 Damien Boisvert (AlphaGameDeveloper)
// 
// This software is released under the MIT License.
// https://opensource.org/licenses/MIT

import { Room } from "./models/Room";

export const rooms: Map<string, Room> = new Map();

export const inMemoryDB: { [key: string]: Map<any, any> } = {};

