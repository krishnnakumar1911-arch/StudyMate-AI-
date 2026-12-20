import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets to use AI features.'),
      {status: 500}
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
  });
}

function formatApiError(err: unknown): {status: number; message: string} {
  const e = err as {status?: number; code?: number; message?: string};
  const rawMessage = e?.message || 'An unexpected error occurred while contacting Gemini.';
  const status = typeof e?.status === 'number' ? e.status : typeof e?.code === 'number' ? e.code : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'API key rejected or invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached for Gemini. Please wait a moment and try again.',
    };
  }
  return {status: status >= 400 && status < 600 ? status : 500, message: rawMessage};
}

function extractJsonString(raw: string | undefined): string {
  if (!raw) return '{}';
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

const TUTOR_MODE_INSTRUCTIONS: Record<string, string> = {
  explain:
    'Explain concepts clearly and step-by-step using intuitive everyday analogies, crisp formatting, and concrete examples. Keep answers concise (2–4 short sections max unless asked for depth).',
  socratic:
    'Use the Socratic method. Do not hand over the final answer immediately unless the student explicitly asks to reveal it. Give a helpful hint, break down the first premise, and end with one focused guiding question.',
  exam:
    'Respond with university exam rigor. Highlight precise terminology, formulas, common grading traps or misconceptions, and concise bullet points suitable for quick exam review.',
};

async function startServer() {
  const app = express();
  app.use(express.json({limit: '12mb'}));

  app.post('/api/gemini/summarize', async (req: Request, res: Response) => {
    try {
      const {
        title = '',
        subject = '',
        notes = '',
        topic = '',
        imageBase64,
        imageMimeType,
      } = req.body as {
        title?: string;
        subject?: string;
        notes?: string;
        topic?: string;
        imageBase64?: string;
        imageMimeType?: string;
      };

      const hasImage = Boolean(imageBase64 && imageMimeType);
      if (!notes.trim() && !topic.trim() && !hasImage) {
        res.status(400).json({error: 'Provide study notes, a topic, or an image to analyze.'});
        return;
      }

      const ai = getAiClient();
      const promptLines = [
        'Build a clear, accurate, university-level structured study guide.',
        title ? `Study Set Title: ${title}` : '',
        subject ? `Subject: ${subject}` : '',
        topic ? `Requested Topic: ${topic}` : '',
        notes.trim() ? `Source Notes:\n${notes.trim()}` : '',
        hasImage
          ? 'Also carefully transcribe key ideas, equations, and diagrams from the attached image into extractedNotes.'
          : '',
        'Return strictly valid JSON matching the requested schema.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const inputContent = hasImage
        ? [
            {
              type: 'image' as const,
              mime_type: imageMimeType as string,
              data: imageBase64 as string,
            },
            {type: 'text' as const, text: promptLines},
          ]
        : promptLines;

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: inputContent,
        system_instruction:
          'You are an academic study architect. Transform rough lecture notes, photos of notes, or topic requests into crisp, scannable, factually precise study guides with clear definitions, formulas, and self-check questions.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: {type: 'string', description: 'Concise study set title.'},
              subject: {type: 'string', description: 'Academic discipline (e.g. Biology, Physics, History).'},
              summary: {type: 'string', description: '2-3 sentence executive synthesis.'},
              extractedNotes: {
                type: 'string',
                description: 'Clean markdown/plain text transcription or structured notes when generated from an image or topic.',
              },
              keyConcepts: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: {type: 'string'},
                    definition: {type: 'string'},
                    example: {type: 'string'},
                  },
                  required: ['term', 'definition'],
                },
              },
              keyFormulasOrFacts: {
                type: 'array',
                items: {type: 'string'},
                description: '3-5 high-yield equations, laws, dates, or core facts.',
              },
              reviewQuestions: {
                type: 'array',
                items: {type: 'string'},
                description: '3-4 thoughtful self-check exam questions.',
              },
            },
            required: ['title', 'subject', 'summary', 'keyConcepts', 'keyFormulasOrFacts', 'reviewQuestions'],
          },
        },
      });

      const parsed = JSON.parse(extractJsonString(interaction.output_text));
      res.json(parsed);
    } catch (err) {
      const {status, message} = formatApiError(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/gemini/flashcards', async (req: Request, res: Response) => {
    try {
      const {title = '', subject = '', notes = '', count = 6, existingFronts = []} = req.body as {
        title?: string;
        subject?: string;
        notes?: string;
        count?: number;
        existingFronts?: string[];
      };

      const safeCount = Math.min(Math.max(Number(count) || 6, 3), 12);
      if (!notes.trim() && !title.trim()) {
        res.status(400).json({error: 'Provide notes or a topic title to generate flashcards.'});
        return;
      }

      const ai = getAiClient();
      const prompt = [
        `Generate ${safeCount} high-yield spaced-repetition flashcards.`,
        title ? `Deck Title: ${title}` : '',
        subject ? `Subject: ${subject}` : '',
        notes.trim() ? `Source Notes:\n${notes.trim()}` : '',
        existingFronts.length > 0
          ? `Avoid duplicating these existing questions:\n- ${existingFronts.slice(0, 20).join('\n- ')}`
          : '',
        'Each flashcard front should test one atomic idea clearly; the back should be concise and accurate; include a short hint that nudges recall without giving away the answer.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          'You create crisp, atomic active-recall flashcards based on cognitive science principles. Keep fronts under 160 characters and backs direct and memorable.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              cards: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    front: {type: 'string'},
                    back: {type: 'string'},
                    hint: {type: 'string'},
                  },
                  required: ['front', 'back', 'hint'],
                },
              },
            },
            required: ['cards'],
          },
        },
      });

      const parsed = JSON.parse(extractJsonString(interaction.output_text));
      res.json({cards: Array.isArray(parsed.cards) ? parsed.cards : []});
    } catch (err) {
      const {status, message} = formatApiError(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/gemini/quiz', async (req: Request, res: Response) => {
    try {
      const {
        title = '',
        subject = '',
        notes = '',
        difficulty = 'Standard',
        count = 5,
      } = req.body as {
        title?: string;
        subject?: string;
        notes?: string;
        difficulty?: string;
        count?: number;
      };

      const safeCount = Math.min(Math.max(Number(count) || 5, 3), 10);
      if (!notes.trim() && !title.trim()) {
        res.status(400).json({error: 'Provide notes or a topic title to generate a quiz.'});
        return;
      }

      const ai = getAiClient();
      const prompt = [
        `Create a ${safeCount}-question multiple-choice practice quiz at "${difficulty}" difficulty.`,
        title ? `Deck Title: ${title}` : '',
        subject ? `Subject: ${subject}` : '',
        notes.trim() ? `Source Notes:\n${notes.trim()}` : '',
        'Each question must have exactly 4 plausible options, a 0-based correctIndex (0-3), and a crisp explanation of why the answer is right and why the main distractor is wrong.',
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: MODEL,
        input: prompt,
        system_instruction:
          'You write fair, conceptually sharp multiple-choice exam questions with realistic distractors and instructive explanations.',
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    prompt: {type: 'string'},
                    options: {
                      type: 'array',
                      items: {type: 'string'},
                      minItems: 4,
                      maxItems: 4,
                    },
                    correctIndex: {type: 'integer'},
                    explanation: {type: 'string'},
                  },
                  required: ['prompt', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const parsed = JSON.parse(extractJsonString(interaction.output_text));
      const questions = Array.isArray(parsed.questions)
        ? parsed.questions
            .filter(
              (q: {prompt?: string; options?: unknown; correctIndex?: number}) =>
                q && typeof q.prompt === 'string' && Array.isArray(q.options) && q.options.length === 4
            )
            .map((q: {prompt: string; options: string[]; correctIndex: number; explanation?: string}) => ({
              prompt: q.prompt,
              options: q.options.slice(0, 4),
              correctIndex: Math.min(Math.max(Number(q.correctIndex) || 0, 0), 3),
              explanation: q.explanation || '',
            }))
        : [];

      res.json({questions});
    } catch (err) {
      const {status, message} = formatApiError(err);
      res.status(status).json({error: message});
    }
  });

  app.post('/api/gemini/tutor', async (req: Request, res: Response) => {
    const {
      deckTitle = '',
      subject = '',
      notes = '',
      summary = '',
      mode = 'explain',
      messages = [],
    } = req.body as {
      deckTitle?: string;
      subject?: string;
      notes?: string;
      summary?: string;
      mode?: 'explain' | 'socratic' | 'exam';
      messages?: Array<{role: 'user' | 'assistant'; content: string}>;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({error: 'Message history cannot be empty.'});
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const ai = getAiClient();
      const modeRule = TUTOR_MODE_INSTRUCTIONS[mode] || TUTOR_MODE_INSTRUCTIONS.explain;
      const contextBlock = [
        deckTitle ? `Active Study Set: ${deckTitle}` : '',
        subject ? `Subject: ${subject}` : '',
        summary ? `Summary: ${summary}` : '',
        notes.trim() ? `Reference Notes:\n${notes.trim().slice(0, 12000)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const systemInstruction = [
        'You are StudyMate AI, a calm, insightful university tutor.',
        modeRule,
        'Ground answers in the student’s reference notes when relevant, and clearly flag when you expand beyond them.',
        'Use clean markdown (bold key terms, concise bullet points, short paragraphs). Avoid unnecessary fluff or emojis.',
        contextBlock ? `\n${contextBlock}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const inputSteps = messages.slice(-14).map((m) =>
        m.role === 'user'
          ? {type: 'user_input' as const, content: [{type: 'text' as const, text: m.content}]}
          : {type: 'model_output' as const, content: [{type: 'text' as const, text: m.content}]}
      );

      const stream = await ai.interactions.create({
        model: MODEL,
        input: inputSteps,
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          sendEvent({type: 'delta', text: event.delta.text});
        }
      }

      sendEvent({type: 'done'});
      res.end();
    } catch (err) {
      const {message} = formatApiError(err);
      sendEvent({type: 'error', error: message});
      res.end();
    }
  });

  // Serve Vite middleware in dev, static build in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyMate AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
