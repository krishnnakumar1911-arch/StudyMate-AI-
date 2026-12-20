import type {ChatMessage, QuizDifficulty, TutorMode} from '../types';

export interface GeneratedStudyGuide {
  title: string;
  subject: string;
  summary: string;
  extractedNotes?: string;
  keyConcepts: Array<{term: string; definition: string; example?: string}>;
  keyFormulasOrFacts: string[];
  reviewQuestions: string[];
}

export interface GeneratedFlashcard {
  front: string;
  back: string;
  hint: string;
}

export interface GeneratedQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

async function parseErrorResponse(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as {error?: string};
    return data.error || `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function generateStudyGuide(payload: {
  title?: string;
  subject?: string;
  notes?: string;
  topic?: string;
  imageBase64?: string;
  imageMimeType?: string;
}): Promise<GeneratedStudyGuide> {
  const res = await fetch('/api/gemini/summarize', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  return (await res.json()) as GeneratedStudyGuide;
}

export async function generateFlashcards(payload: {
  title: string;
  subject: string;
  notes: string;
  count: number;
  existingFronts: string[];
}): Promise<GeneratedFlashcard[]> {
  const res = await fetch('/api/gemini/flashcards', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  const data = (await res.json()) as {cards?: GeneratedFlashcard[]};
  return data.cards || [];
}

export async function generateQuiz(payload: {
  title: string;
  subject: string;
  notes: string;
  difficulty: QuizDifficulty;
  count: number;
}): Promise<GeneratedQuizQuestion[]> {
  const res = await fetch('/api/gemini/quiz', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  const data = (await res.json()) as {questions?: GeneratedQuizQuestion[]};
  return data.questions || [];
}

export async function streamTutorChat(
  payload: {
    deckTitle: string;
    subject: string;
    notes: string;
    summary: string;
    mode: TutorMode;
    messages: Array<Pick<ChatMessage, 'role' | 'content'>>;
  },
  onDelta: (chunk: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch('/api/gemini/tutor', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }
  if (!res.body) {
    throw new Error('Streaming response body unavailable.');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, {stream: true});

    const parts = buffer.split('\n\n');
    buffer = parts.pop() || '';

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      const event = JSON.parse(jsonStr) as {type: string; text?: string; error?: string};
      if (event.type === 'delta' && event.text) {
        onDelta(event.text);
      } else if (event.type === 'error') {
        throw new Error(event.error || 'Tutor response interrupted.');
      }
    }
  }
}

export function fileToBase64(file: File): Promise<{base64: string; mimeType: string}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Could not read file data.'));
        return;
      }
      resolve({
        base64: result.slice(commaIndex + 1),
        mimeType: file.type || 'image/jpeg',
      });
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
