import {useCallback, useEffect, useState} from 'react';
import {FlashcardsView} from './components/FlashcardsView';
import {LibraryView} from './components/LibraryView';
import {NewDeckModal} from './components/NewDeckModal';
import {ProgramsView} from './components/ProgramsView';
import {QuizView} from './components/QuizView';
import {WorkspaceView} from './components/WorkspaceView';
import {INITIAL_STATS, STARTER_DECKS} from './data/starterDecks';
import type {AppView, Flashcard, QuizDifficulty, QuizQuestion, RatingQuality, StudyDeck, StudyStats} from './types';

const DECKS_STORAGE_KEY = 'studymate_ai_decks_v2';
const STATS_STORAGE_KEY = 'studymate_ai_stats_v1';
const PREFS_STORAGE_KEY = 'studymate_ai_prefs_v1';

function loadDecks(): StudyDeck[] {
  try {
    const raw = window.localStorage.getItem(DECKS_STORAGE_KEY);
    if (!raw) return STARTER_DECKS;
    const parsed = JSON.parse(raw) as StudyDeck[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : STARTER_DECKS;
  } catch {
    return STARTER_DECKS;
  }
}

function loadStats(): StudyStats {
  try {
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return INITIAL_STATS;
    const parsed = JSON.parse(raw) as StudyStats;
    return typeof parsed.totalStudyMinutes === 'number' ? parsed : INITIAL_STATS;
  } catch {
    return INITIAL_STATS;
  }
}

function applySpacedRepetition(card: Flashcard, quality: RatingQuality): Flashcard {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  if (quality === 'again') {
    return {
      ...card,
      intervalDays: 0,
      reps: 0,
      ease: Math.max(1.3, card.ease - 0.2),
      nextReviewAt: now,
      mastered: false,
    };
  }
  if (quality === 'hard') {
    const nextInterval = Math.max(1, card.intervalDays || 1);
    return {
      ...card,
      intervalDays: nextInterval,
      reps: card.reps + 1,
      ease: Math.max(1.3, card.ease - 0.1),
      nextReviewAt: now + nextInterval * dayMs,
      mastered: false,
    };
  }
  if (quality === 'good') {
    const nextInterval = card.reps >= 1 ? Math.max(3, Math.round(card.intervalDays * card.ease)) : 3;
    return {
      ...card,
      intervalDays: nextInterval,
      reps: card.reps + 1,
      nextReviewAt: now + nextInterval * dayMs,
      mastered: nextInterval >= 3,
    };
  }
  const nextInterval = Math.max(6, Math.round((card.intervalDays || 3) * (card.ease + 0.15)));
  return {
    ...card,
    intervalDays: nextInterval,
    reps: card.reps + 1,
    ease: Math.min(3.0, card.ease + 0.15),
    nextReviewAt: now + nextInterval * dayMs,
    mastered: true,
  };
}

const NAV_ITEMS: Array<{id: AppView; label: string}> = [
  {id: 'programs', label: 'Programs'},
  {id: 'library', label: 'Library'},
  {id: 'workspace', label: 'Workspace'},
  {id: 'flashcards', label: 'Flashcards'},
  {id: 'quiz', label: 'Quiz'},
];

function loadPrefs(): {studentName: string; language: string} {
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return {studentName: '', language: 'English'};
    const parsed = JSON.parse(raw) as {studentName?: string; language?: string};
    return {
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      language: typeof parsed.language === 'string' ? parsed.language : 'English',
    };
  } catch {
    return {studentName: '', language: 'English'};
  }
}

export default function App() {
  const [decks, setDecks] = useState<StudyDeck[]>(loadDecks);
  const [stats, setStats] = useState<StudyStats>(loadStats);
  const [prefs, setPrefs] = useState<{studentName: string; language: string}>(loadPrefs);
  const [view, setView] = useState<AppView>('programs');
  const [activeDeckId, setActiveDeckId] = useState<string>(() => loadDecks()[0]?.id || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [queuedTutorPrompt, setQueuedTutorPrompt] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(DECKS_STORAGE_KEY, JSON.stringify(decks));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [decks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [stats]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [prefs]);

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];

  const updateDeck = useCallback((deckId: string, updater: (deck: StudyDeck) => StudyDeck) => {
    setDecks((prev) => prev.map((d) => (d.id === deckId ? updater(d) : d)));
  }, []);

  const handleOpenDeck = (deckId: string, targetView: AppView = 'workspace') => {
    setActiveDeckId(deckId);
    setView(targetView);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleDeleteDeck = (deckId: string) => {
    setDecks((prev) => {
      const next = prev.filter((d) => d.id !== deckId);
      if (activeDeckId === deckId && next[0]) {
        setActiveDeckId(next[0].id);
      }
      return next;
    });
  };

  const handleCreatedDeck = (deck: StudyDeck) => {
    setDecks((prev) => [deck, ...prev]);
    setActiveDeckId(deck.id);
    setModalOpen(false);
    setView('workspace');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleRateCard = (deckId: string, cardId: string, quality: RatingQuality) => {
    updateDeck(deckId, (d) => ({
      ...d,
      flashcards: d.flashcards.map((c) => (c.id === cardId ? applySpacedRepetition(c, quality) : c)),
      updatedAt: Date.now(),
    }));
  };

  const handleAddCards = (
    deckId: string,
    cards: Array<{front: string; back: string; hint: string}>
  ) => {
    const now = Date.now();
    updateDeck(deckId, (d) => ({
      ...d,
      flashcards: [
        ...d.flashcards,
        ...cards.map((c, idx) => ({
          id: `fc-${now}-${idx}`,
          front: c.front,
          back: c.back,
          hint: c.hint,
          intervalDays: 0,
          ease: 2.5,
          reps: 0,
          nextReviewAt: now - 1000,
          mastered: false,
        })),
      ],
      updatedAt: now,
    }));
  };

  const handleDeleteCard = (deckId: string, cardId: string) => {
    updateDeck(deckId, (d) => ({
      ...d,
      flashcards: d.flashcards.filter((c) => c.id !== cardId),
      updatedAt: Date.now(),
    }));
  };

  const handleReplaceQuiz = (deckId: string, questions: QuizQuestion[]) => {
    updateDeck(deckId, (d) => ({
      ...d,
      quizQuestions: questions,
      updatedAt: Date.now(),
    }));
  };

  const handleRecordScore = (
    deckId: string,
    correct: number,
    total: number,
    difficulty: QuizDifficulty
  ) => {
    updateDeck(deckId, (d) => ({
      ...d,
      lastQuizScore: {correct, total, difficulty, completedAt: Date.now()},
      updatedAt: Date.now(),
    }));
  };

  const handleLogSession = (deckId: string, deckTitle: string, minutes: number) => {
    setStats((prev) => ({
      totalStudyMinutes: prev.totalStudyMinutes + minutes,
      sessions: [
        {
          id: `sess-${Date.now()}`,
          deckId,
          deckTitle,
          minutes,
          completedAt: Date.now(),
        },
        ...prev.sessions,
      ].slice(0, 30),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#111827]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E5E7EB]">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setView('library')}
            className="font-display text-xl font-semibold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            StudyMate AI
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#111827] border-[#1D4ED8]'
                      : 'text-[#4B5563] border-transparent hover:text-[#111827]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
          >
            New Study Set
          </button>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden flex items-center gap-4 px-6 border-t border-[#F1F5F9] overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-[#111827] border-[#1D4ED8]'
                    : 'text-[#6B7280] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {view === 'programs' && (
          <ProgramsView
            studentName={prefs.studentName}
            onSaveStudentName={(name) => setPrefs((p) => ({...p, studentName: name}))}
            language={prefs.language}
            onSaveLanguage={(language) => setPrefs((p) => ({...p, language}))}
            decks={decks}
            onOpenDeck={(id) => handleOpenDeck(id, 'workspace')}
            onOpenWorkspaceWithSubject={(subjectName) => {
              const pyDeck = decks.find((d) => d.id === 'deck-python-basics') || decks[0];
              if (pyDeck) {
                setActiveDeckId(pyDeck.id);
                setQueuedTutorPrompt(
                  `Give me a beginner-friendly overview of ${subjectName} in ${prefs.language} with 3 key concepts and one practice question.`
                );
                setView('workspace');
              } else {
                setModalOpen(true);
              }
            }}
            onAskTutor={(question) => {
              const pyDeck = decks.find((d) => d.id === 'deck-python-basics') || decks[0];
              if (pyDeck) {
                setActiveDeckId(pyDeck.id);
              }
              setQueuedTutorPrompt(question);
              setView('workspace');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
          />
        )}

        {view === 'library' && (
          <LibraryView
            decks={decks}
            stats={stats}
            activeDeckId={activeDeck?.id || ''}
            onOpenDeck={(id) => handleOpenDeck(id, 'workspace')}
            onOpenFlashcards={(id) => handleOpenDeck(id, 'flashcards')}
            onOpenQuiz={(id) => handleOpenDeck(id, 'quiz')}
            onCreateNew={() => setModalOpen(true)}
            onDeleteDeck={handleDeleteDeck}
          />
        )}

        {view === 'workspace' && activeDeck && (
          <WorkspaceView
            decks={decks}
            activeDeck={activeDeck}
            sessions={stats.sessions}
            queuedTutorPrompt={queuedTutorPrompt}
            onClearQueuedPrompt={() => setQueuedTutorPrompt(null)}
            onSelectDeck={setActiveDeckId}
            onUpdateDeck={updateDeck}
            onOpenFlashcards={() => setView('flashcards')}
            onOpenQuiz={() => setView('quiz')}
            onLogSession={handleLogSession}
          />
        )}

        {view === 'flashcards' && activeDeck && (
          <FlashcardsView
            decks={decks}
            activeDeck={activeDeck}
            onSelectDeck={setActiveDeckId}
            onRateCard={handleRateCard}
            onAddCards={handleAddCards}
            onDeleteCard={handleDeleteCard}
          />
        )}

        {view === 'quiz' && activeDeck && (
          <QuizView
            decks={decks}
            activeDeck={activeDeck}
            onSelectDeck={setActiveDeckId}
            onReplaceQuiz={handleReplaceQuiz}
            onRecordScore={handleRecordScore}
            onAddCardsFromMissed={handleAddCards}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E7EB] mt-16">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span>StudyMate AI · Saved locally in your browser</span>
          <span>Study guides, spaced repetition & Socratic tutoring</span>
        </div>
      </footer>

      <NewDeckModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreatedDeck}
      />
    </div>
  );
}
