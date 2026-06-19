/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OFMProfile } from '../types';

// Large sets of realistic first names split by typical flavor
const US_FIRST_NAMES = [
  'Luna', 'Chloe', 'Madison', 'Ashley', 'Sophia', 'Emma', 'Olivia', 'Isabella', 
  'Mia', 'Abigail', 'Hannah', 'Hailey', 'Sarah', 'Ava', 'Emily', 'Lily', 'Zoe', 
  'Grace', 'Avery', 'Harper', 'Ella', 'Amelia', 'Scarlett', 'Stella', 'Sadie', 
  'Piper', 'Zoey', 'Riley', 'Aubrey', 'Maya', 'Ruby', 'Bella', 'Penelope', 'Layla',
  'Charlie', 'Daisy', 'Brooke', 'Lola', 'Willow', 'Kylie', 'Savannah', 'Lexi'
];

const UK_FIRST_NAMES = [
  'Amelia', 'Olivia', 'Isla', 'Ava', 'Mia', 'Isabella', 'Sophia', 'Grace', 'Lily',
  'Freya', 'Florence', 'Evie', 'Ella', 'Rosie', 'Ruby', 'Poppy', 'Daisy', 'Ellie',
  'Jessica', 'Maisie', 'Scarlett', 'Sienna', 'Lola', 'Harper', 'Pheobe', 'Lacey',
  'Imogen', 'Holly', 'Molly', 'Georgia', 'Matilda', 'Eleanor', 'Megan', 'Lilly',
  'Alice', 'Elizabeth', 'Harriet', 'Zara', 'Evelyn', 'Heidi', 'Paige', 'Summer'
];

const LAST_NAMES = [
  'Miller', 'Smith', 'Taylor', 'Johnson', 'Jones', 'Brown', 'Davis', 'Wilson',
  'Evans', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson',
  'Clark', 'Lewis', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright',
  'Hill', 'Scott', 'Green', 'Adams', 'Baker', 'Carter', 'Mitchell', 'Roberts', 'Turner'
];

// Aesthetic/Cute emojis commonly used for creator profiles
const CUTE_EMOJIS = [
  '👯', '✨', '🌸', '🍒', '🧸', '🕊️', '🍦', '🧚‍♀️', '🍭', '🎀', '🪄', '💖', '🍼', 
  '🐰', '🌙', '💫', '🦋', '🍯', '🥯', '🍰', '🍓', '🧁', '🍿', '🍑', '🐾', '🎈'
];

const CUTE_WORDS = [
  'bunny', 'cuttie', 'sweety', 'honey', 'angel', 'baby', 'princess', 'doll', 
  'kitty', 'pixie', 'fairy', 'peach', 'cherry', 'rose', 'star', 'sun', 'sky', 
  'cloud', 'cozy', 'babe', 'love', 'pink', 'soft', 'mini', 'little'
];

const INSTAGRAM_PATTERNS = [
  (first: string, word: string) => `${first.toLowerCase()}.${word.toLowerCase()}`,
  (first: string, word: string) => `${first.toLowerCase()}_${word.toLowerCase()}`,
  (first: string, word: string) => `iam${first.toLowerCase()}`,
  (first: string, word: string) => `${first.toLowerCase()}.${word.toLowerCase()}.xo`,
  (first: string, word: string) => `its.${first.toLowerCase()}.${word.toLowerCase()}`,
  (first: string, word: string) => `${first.toLowerCase()}_xo`,
  (first: string, word: string) => `${first.toLowerCase()}${word.toLowerCase()}`,
  (first: string, word: string) => `${first.toLowerCase()}.${word.toLowerCase()}.m`,
  (first: string, last: string) => `${first.toLowerCase()}_${last.toLowerCase()}`
];

const EMAIL_PATTERNS = [
  (first: string, last: string, year: number) => `${first.toLowerCase()}${last.toLowerCase()}${year}@outlook.com`,
  (first: string, last: string, year: number) => `${first.toLowerCase()}.${last.toLowerCase()}.${year}@gmail.com`,
  (first: string, word: string, year: number) => `${first.toLowerCase()}${word.toLowerCase()}${year}@outlook.com`,
  (first: string, last: string, year: number) => `${first.toLowerCase()}_${last.toLowerCase()}_${year}@outlook.com`,
  (first: string, word: string) => `${first.toLowerCase()}.${word.toLowerCase()}@outlook.com`,
  (first: string, last: string) => `${first.toLowerCase()}.${last.toLowerCase()}_of@gmail.com`
];

/**
 * Generate a secure, easy-to-type, phonetic customized password. e.g. "luna246M1"
 */
function generatePassword(firstName: string): string {
  const base = firstName.toLowerCase();
  const digits = Math.floor(100 + Math.random() * 900); // 3 random digits, e.g. 246
  const capital = String.fromCharCode(65 + Math.floor(Math.random() * 26)); // Random letter A-Z, e.g. M
  const endDigit = Math.floor(1 + Math.random() * 9); // e.g. 1
  return `${base}${digits}${capital}${endDigit}`;
}

/**
 * Generates a mock date of birth ensuring they are 18-24 years old based on the current date of June 19, 2026.
 */
function generateDOB(): { dob: string; age: number; birthYear: number } {
  // Current date parameters: June 19, 2026
  const currentYear = 2026;
  const currentMonth = 6; // June
  const currentDay = 19;

  // Generate target age: 18 to 24 inclusive
  const age = Math.floor(18 + Math.random() * 7); // 18, 19, 20, 21, 22, 23, 24
  
  const birthYear = currentYear - age;
  
  // Random day/month
  const month = Math.floor(1 + Math.random() * 12);
  let day = Math.floor(1 + Math.random() * 28); // 28 is safe for all months
  
  // Formatting helper
  const formattedDay = day < 10 ? `0${day}` : `${day}`;
  const formattedMonth = month < 10 ? `0${month}` : `${month}`;
  
  return {
    dob: `${formattedDay}/${formattedMonth}/${birthYear}`,
    age,
    birthYear
  };
}

/**
 * Procedural generator for OFM creator profile.
 */
export function generateRandomProfile(nationality: 'US' | 'UK' = 'US'): OFMProfile {
  const id = Math.random().toString(36).substring(2, 11);
  
  const namesList = nationality === 'US' ? US_FIRST_NAMES : UK_FIRST_NAMES;
  const firstName = namesList[Math.floor(Math.random() * namesList.length)];
  const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  
  const cuteWord = CUTE_WORDS[Math.floor(Math.random() * CUTE_WORDS.length)];
  const emoji = CUTE_EMOJIS[Math.floor(Math.random() * CUTE_EMOJIS.length)];
  
  // Display name styled like a profile title: e.g. "Luna Bunny 👯" or "Mia Honey 🍒"
  const displayName = `${firstName} ${cuteWord.charAt(0).toUpperCase() + cuteWord.slice(1)} ${emoji}`;
  
  // Instagram username generating
  const instaPattern = INSTAGRAM_PATTERNS[Math.floor(Math.random() * INSTAGRAM_PATTERNS.length)];
  const instagramUsername = instaPattern(firstName, cuteWord);
  
  // Date of Birth & Age calculations
  const { dob, age, birthYear } = generateDOB();
  
  // Suggested Email generating
  const emailPattern = EMAIL_PATTERNS[Math.floor(Math.random() * EMAIL_PATTERNS.length)];
  const suggestedEmail = emailPattern(firstName, lastName, birthYear);
  
  // Password generating
  const generatedPassword = generatePassword(firstName);
  
  // Created date is today (19/06/2026 based on mock system timestamp)
  const createdAt = '19/06/2026';
  
  // Auto link generation based on username
  const cleanUsername = instagramUsername.trim().replace(/^@/, '');
  const instagramUrl = `https://www.instagram.com/${cleanUsername}/`;
  const threadsUrl = `https://www.threads.net/@${cleanUsername}`;
  const tiktokUrl = `https://www.tiktok.com/@${cleanUsername}`;
  const xUrl = `https://x.com/${cleanUsername}`;

  return {
    id,
    displayName,
    firstName,
    lastName,
    instagramUsername,
    dob,
    age,
    suggestedEmail,
    generatedPassword,
    createdAt,
    statusEmail: 'Non créé',
    statusInstagram: 'Non créé',
    notes: '',
    nationality,
    instagramUrl,
    threadsUrl,
    tiktokUrl,
    xUrl
  };
}
