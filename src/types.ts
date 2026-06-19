/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OFMProfile {
  id: string;
  displayName: string;
  firstName: string;
  lastName: string;
  instagramUsername: string;
  dob: string; // Dynamic format "DD/MM/YYYY" as shown in description
  age: number; // Computed age
  suggestedEmail: string;
  generatedPassword: string;
  createdAt: string; // Format "DD/MM/YYYY"
  statusEmail: 'Non créé' | 'Créé';
  statusInstagram: 'Non créé' | 'Créé';
  notes: string;
  nationality: 'US' | 'UK';
  instagramUrl?: string;
  threadsUrl?: string;
  tiktokUrl?: string;
  xUrl?: string;
  instagramBio?: string;
  threadsBio?: string;
  instagramCaptions?: string;
  cta?: string;
  hashtags?: string;
  generationHistory?: {
    id: string;
    type: 'bio' | 'caption' | 'cta' | 'all';
    text: string;
    styleOrContext: string;
    timestamp: string;
  }[];
}

