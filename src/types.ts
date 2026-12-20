export type AppView = 'programs' | 'library' | 'workspace' | 'flashcards' | 'quiz';

export type TutorMode = 'explain' | 'socratic' | 'exam';

export type QuizDifficulty = 'Foundational' | 'Standard' | 'Challenging';

export type RatingQuality = 'again' | 'hard' | 'good' | 'easy';

export interface KeyConcept {
  id: string;
  term: string;
  definition: string;
  example?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint: string;
  intervalDays: number;
  ease: number;
  reps: number;
  nextReviewAt: number;
  mastered: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: TutorMode;
  createdAt: number;
}

export interface StudyDeck {
  id: string;
  title: string;
  subject: string;
  coverImage?: string;
  notes: string;
  summary: string;
  keyConcepts: KeyConcept[];
  keyFormulasOrFacts: string[];
  reviewQuestions: string[];
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
  chatHistory: ChatMessage[];
  lastQuizScore?: {
    correct: number;
    total: number;
    difficulty: QuizDifficulty;
    completedAt: number;
  };
  updatedAt: number;
}

export interface StudySessionLog {
  id: string;
  deckId: string;
  deckTitle: string;
  minutes: number;
  completedAt: number;
}

export interface StudyStats {
  totalStudyMinutes: number;
  sessions: StudySessionLog[];
}
