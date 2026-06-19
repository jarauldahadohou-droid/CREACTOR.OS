/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header according to gemini-api guidelines
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI enhancement features will be disabled.");
      return null;
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ai;
}

/**
 * Executes a Gemini request with automatic retries (exponential backoff)
 * and automatic fallback to stable alternative models on transient occurrences or 503 errors.
 */
async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}): Promise<any> {
  // Ordered sequence of fallback models to address high-demand outages
  const models = [
    'gemini-3.5-flash',
    'gemini-flash-latest',
    'gemini-3.1-flash-lite'
  ];

  const client = getGeminiClient();
  if (!client) {
    throw new Error('Gemini client not configured. Please supply a valid GEMINI_API_KEY.');
  }

  let lastError: any = null;

  for (const modelName of models) {
    const maxRetries = 3;
    let delay = 1000; // start with 1s

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[AI Engine] Attempting model "${modelName}" (try ${attempt}/${maxRetries})...`);
        const response = await client.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: params.config,
        });

        if (response && response.text) {
          console.log(`[AI Engine] Generation succeeded using model "${modelName}".`);
          return response;
        }
      } catch (error: any) {
        lastError = error;
        const msg = error.message || '';
        const isTransient = 
          msg.includes('503') || 
          msg.includes('UNAVAILABLE') || 
          msg.includes('high demand') ||
          msg.includes('overloaded') ||
          msg.includes('Too Many Requests') ||
          msg.includes('429') ||
          msg.includes('Resource has been exhausted');

        console.warn(`[AI Engine] Model "${modelName}" failed on attempt ${attempt}. Error: ${msg}`);

        if (isTransient && attempt < maxRetries) {
          console.log(`[AI Engine] Transient error detected. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // exponential backoff
        } else {
          // Break out of the inner loop to try the next fallback model immediately if it's a fatal or we exhausted attempts
          break;
        }
      }
    }
  }

  // If we end up here, everything failed.
  throw lastError || new Error('All model configurations and retries failed.');
}

// Full API endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

/**
 * Enhanced profile handler calling Gemini on the server side
 */
app.post('/api/enhance-profile', async (req, res) => {
  try {
    const client = getGeminiClient();
    if (!client) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'Gemini API key is not configured. Please set GEMINI_API_KEY in your settings/secrets.'
      });
    }

    const { firstName, displayName, instagramUsername, age, nationality } = req.body;

    const prompt = `You are an expert content strategist for female models/creators on private social platforms like OnlyFans/Fansly.
Generate an engaging, personalized marketing profile for a creator with the following details:
- Name: ${firstName} (Display Name: ${displayName})
- Age: ${age} years old
- Location Style: ${nationality === 'US' ? 'United States (young American college/cali vibe)' : 'United Kingdom (young British london/essex vibe)'}
- Instagram Handle suggestion: ${instagramUsername}

Please provide:
1. "bio": A short, catchy, seductive, playboy/cozy style bio (under 160 characters) with 1-2 emoji.
2. "niche": A short content theme recommendation (e.g. "Cottagecore girlfriend", "Cali college cheerleader", "Alt/E-Girl gamer").
3. "interests": 4 keywords representing hobbies/interests that fit her personality (e.g. ['baking', 'tennis', 'cozy gaming', 'anime']).
4. "postIdeas": 3 quick creative photo/post content concepts that match this persona (e.g. "Morning coffee bed selfie", "Tennis skirt outfit check").

Output strictly a JSON with this structure. Do not output anything outside JSON.`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['bio', 'niche', 'interests', 'postIdeas'],
          properties: {
            bio: {
              type: Type.STRING,
              description: 'Short profile biography under 160 characters.'
            },
            niche: {
              type: Type.STRING,
              description: 'Character archetype name / thematic angle.'
            },
            interests: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of 4 interests/hobbies.'
            },
            postIdeas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of 3 content/post ideas.'
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Gemini Profile Enhancement failed:', error);
    return res.status(500).json({
      error: 'Failed to enhance profile',
      message: error.message || 'An error occurred during Gemini profile generation.'
    });
  }
});

/**
 * Endpoint to generate the whole Social Assets marketing kit (Instagram Bio, Threads Bio, Captions, CTA, Hashtags)
 */
app.post('/api/generate-marketing-kit', async (req, res) => {
  try {
    const client = getGeminiClient();
    if (!client) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'Gemini API key is not configured. Please set GEMINI_API_KEY in your settings/secrets.'
      });
    }

    const { 
      firstName, 
      displayName, 
      instagramUsername, 
      profileStyle, 
      tone, 
      language, 
      seductionLevel 
    } = req.body;

    const prompt = `You are a world-class content viral strategist and marketing manager for social media creators (fashion, fitness, lifestyle, glamour, e-girl, hot/playgirl).
Generate exactly 2 distinct highly engaging variants of the social media marketing kit for the following creator profile:
- Creator Name: ${firstName}
- Screen Display Name / Vibe: ${displayName}
- Target Username: ${instagramUsername}
- Niche Style chosen: ${profileStyle || 'lifestyle'}
- Communication Tone: ${tone || 'playful'}
- Language of Output: ${language || 'French'}
- Seduction / Attraction Level: ${seductionLevel || 'glamour'}

Requirements for each of the 2 variants:
1. "instagramBio": Seductive, eye-catching, and extremely click-enticing bio under 150 characters. Compliant with Instagram rules (no raw explicit words like "NSFW", "OF", "nude", but uses elegant, playful hints like "my secret room", "see behind the scenes 🍒", "private link below"). Use relevant emojis.
2. "threadsBio": A witty, conversational and highly interactive bio for Threads (under 130 characters) that encourages threads posts engagements (e.g. "Ask me anything in dm 🧸", "posting daily thoughts & teasers").
3. "instagramCaptions": A highly clickable caption for her next main feed photo/reel post. It should prompt a question or invite user comments to boost organic algorithmic reach.
4. "cta": A sharp Call To Action encouraging fans to click the link bio (e.g., "Exclusive content & more... 👇").
5. "hashtags": A string of 5-8 highly targeted, relevant, non-shadowbanned hashtags matching the chosen niche style (e.g. #fitgirl #lifestylevlog #fashiongoals).

Return strictly a JSON object matching the defined schema. No markdown formatting wrap except raw JSON string.`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['variants'],
          properties: {
            variants: {
              type: Type.ARRAY,
              description: 'List containing exactly 2 complete marketing kit variations',
              items: {
                type: Type.OBJECT,
                required: ['instagramBio', 'threadsBio', 'instagramCaptions', 'cta', 'hashtags'],
                properties: {
                  instagramBio: { type: Type.STRING },
                  threadsBio: { type: Type.STRING },
                  instagramCaptions: { type: Type.STRING },
                  cta: { type: Type.STRING },
                  hashtags: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Gemini Marketing Kit generation failed:', error);
    return res.status(500).json({
      error: 'Failed to generate marketing kit',
      message: error.message || 'An error occurred during Gemini AI kit generation.'
    });
  }
});

/**
 * Endpoint to generate multi-variant captions based on custom settings (1, 5, 10, or 20 variants, language, length)
 */
app.post('/api/generate-captions', async (req, res) => {
  try {
    const client = getGeminiClient();
    if (!client) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'Gemini API key is not configured. Please set GEMINI_API_KEY in your settings/secrets.'
      });
    }

    const {
      firstName,
      displayName,
      instagramUsername,
      count,
      style,
      postType,
      language,
      length
    } = req.body;

    const itemsToGenerate = Math.min(Math.max(Number(count) || 1, 1), 20);

    const prompt = `You are a legendary, high-converting social media copywriter specializing in Instagram feed captions, Reels, and engaging interactive Stories for modern lifestyle/glamour models and fashion/fitness creators.
Please generate exactly ${itemsToGenerate} distinct, highly engaging, creative, and organic caption versions for the following creator profile:
- Creator First Name: ${firstName}
- Screen Display Name / Vibe: ${displayName}
- Handle Reference: @${instagramUsername || 'creator'}

Settings for this generation batch:
- Theme / Category requested: ${style || 'general engagement'}
- Medium Type/Post format: ${postType || 'Photo Feed'}
- Length of the captions: ${length || 'Medium'} (Short = under 55 chars, Medium = 110-250 chars, Long = detailed with rich line-breaks and clear hook blocks)
- Language of Output: ${language || 'French'}

Requirements for the generated list of captions:
1. Every caption in this batch must be completely unique, avoiding repetitive phrases or structures.
2. Incorporate custom spacing, engaging open questions, elegant emoji placements, organic hooks to boost comments and shares, and clear calls to action (CTAs).
3. Compliant with community rules (no explicit keywords - use subtle, sophisticated glamour/playful hints instead).
4. Provide customized tags/hashtags organic blocks at the end of each caption itself (related to ${style}).

Return strictly a JSON object with a single "captions" key containing an array of exactly ${itemsToGenerate} strings.`;

    const response = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['captions'],
          properties: {
            captions: {
              type: Type.ARRAY,
              description: `List containing exactly ${itemsToGenerate} distinct and creative captions matching the requested criteria.`,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    return res.json(parsedData);
  } catch (error: any) {
    console.error('Gemini Captions generation failed:', error);
    return res.status(500).json({
      error: 'Failed to generate captions',
      message: error.message || 'An error occurred during Gemini AI captions generation.'
    });
  }
});

async function main() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Mounted Vite middleware');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

main();
