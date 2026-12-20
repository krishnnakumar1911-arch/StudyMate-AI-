import {useState} from 'react';
import {ArrowRight, BookOpen, Plus, Search, Trash2} from 'lucide-react';
import {HERO_IMAGE} from '../data/starterDecks';
import type {StudyDeck, StudyStats} from '../types';

interface LibraryViewProps {
  decks: StudyDeck[];
  stats: StudyStats;
  activeDeckId: string;
  onOpenDeck: (deckId: string) => void;
  onOpenFlashcards: (deckId: string) => void;
  onOpenQuiz: (deckId: string) => void;
  onCreateNew: () => void;
  onDeleteDeck: (deckId: string) => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffMin = Math.max(1, Math.round((Date.now() - timestamp) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.round(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.round(diffHrs / 24);
  return diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`;
}

function DeckCover({deck}: {deck: StudyDeck}) {
  const [failed, setFailed] = useState(false);

  if (deck.coverImage && !failed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF2F6]">
        <img
          src={deck.coverImage}
          alt={deck.title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#F1F5F9] via-[#E8EEF5] to-[#DFE7F2] flex flex-col justify-between p-6">
      <BookOpen className="w-5 h-5 text-[#1D4ED8]/70" strokeWidth={1.6} />
      <div>
        <p className="text-xs font-medium text-[#475569]">{deck.subject}</p>
        <p className="font-display text-lg font-semibold text-[#111827] leading-snug mt-1 line-clamp-2">
          {deck.title}
        </p>
      </div>
    </div>
  );
}

export function LibraryView({
  decks,
  stats,
  activeDeckId,
  onOpenDeck,
  onOpenFlashcards,
  onOpenQuiz,
  onCreateNew,
  onDeleteDeck,
}: LibraryViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [heroError, setHeroError] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const subjects = ['All', ...Array.from(new Set(decks.map((d) => d.subject)))];
  const now = Date.now();

  const filteredDecks = decks.filter((deck) => {
    const matchesSubject = subjectFilter === 'All' || deck.subject === subjectFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      deck.title.toLowerCase().includes(q) ||
      deck.subject.toLowerCase().includes(q) ||
      deck.summary.toLowerCase().includes(q);
    return matchesSubject && matchesQuery;
  });

  const totalCards = decks.reduce((acc, d) => acc + d.flashcards.length, 0);
  const dueCards = decks.reduce(
    (acc, d) => acc + d.flashcards.filter((c) => !c.mastered || c.nextReviewAt <= now).length,
    0
  );
  const masteredCards = decks.reduce(
    (acc, d) => acc + d.flashcards.filter((c) => c.mastered).length,
    0
  );

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];

  return (
    <div className="max-w-[1280px] mx-auto px-6 md:px-10 py-8 md:py-12 space-y-12">
      {/* Editorial 2-column Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center py-2">
          <p className="text-sm font-medium text-[#1D4ED8] mb-3">Personal study studio</p>
          <h1
            className="font-display text-[clamp(2.25rem,3.6vw,3.35rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#111827] max-w-xl"
            style={{textWrap: 'balance'}}
          >
            Turn lecture notes into lasting mastery
          </h1>
          <p className="text-[16px] leading-[1.65] text-[#4B5563] mt-5 max-w-lg">
            Organize your courses, synthesize structured study guides from notes or photos, review
            spaced-repetition flashcards, and think through hard problems with a Socratic tutor.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-8">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              New Study Set
            </button>
            {activeDeck && (
              <button
                type="button"
                onClick={() => onOpenDeck(activeDeck.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-[#111827] hover:bg-[#EEF2F6] transition-colors whitespace-nowrap shrink-0"
              >
                Resume {activeDeck.title}
                <ArrowRight className="w-4 h-4 text-[#4B5563]" />
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] lg:min-h-[340px] rounded-xl overflow-hidden bg-[#E5E7EB]">
            {!heroError ? (
              <img
                src={HERO_IMAGE}
                alt="Sunlit minimalist oak study desk with open linen notebook and pen"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#EFF6FF] via-[#F1F5F9] to-[#E2E8F0] flex items-center justify-center p-10">
                <p className="font-display text-2xl text-[#1E3A8A]/80 text-center">
                  StudyMate AI
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quiet 4-column Summary Strip */}
      <section
        aria-label="Study summary"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5E7EB] divide-y lg:divide-y-0 lg:divide-x divide-[#E5E7EB]"
      >
        <div className="py-5 px-4 lg:pl-0">
          <p className="text-xs font-medium text-[#6B7280]">Study sets</p>
          <p className="font-display text-3xl font-semibold text-[#111827] tabular-nums mt-1">
            {decks.length}
          </p>
        </div>
        <div className="py-5 px-4 lg:px-8">
          <p className="text-xs font-medium text-[#6B7280]">Cards due for review</p>
          <p className="font-display text-3xl font-semibold text-[#111827] tabular-nums mt-1">
            {dueCards}
          </p>
        </div>
        <div className="py-5 px-4 lg:px-8">
          <p className="text-xs font-medium text-[#6B7280]">Cards mastered</p>
          <p className="font-display text-3xl font-semibold text-[#111827] tabular-nums mt-1">
            {masteredCards}
            <span className="text-base font-sans font-normal text-[#6B7280] ml-1.5">
              / {totalCards}
            </span>
          </p>
        </div>
        <div className="py-5 px-4 lg:pl-8 lg:pr-0">
          <p className="text-xs font-medium text-[#6B7280]">Focused study time</p>
          <p className="font-display text-3xl font-semibold text-[#111827] tabular-nums mt-1">
            {stats.totalStudyMinutes}
            <span className="text-base font-sans font-normal text-[#6B7280] ml-1.5">min</span>
          </p>
        </div>
      </section>

      {/* Study Sets Collection */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg w-fit">
            {subjects.map((subject) => {
              const active = subjectFilter === subject;
              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setSubjectFilter(subject)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {subject}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search study sets..."
              aria-label="Search study sets"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
        </div>

        {filteredDecks.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#E5E7EB] rounded-xl">
            <p className="font-display text-xl text-[#111827]">No matching study sets</p>
            <p className="text-sm text-[#6B7280] mt-2">
              {decks.length === 0
                ? 'Create your first study set from lecture notes, a photo, or a topic.'
                : 'Try adjusting your subject filter or search query.'}
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Study Set
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredDecks.map((deck) => {
              const due = deck.flashcards.filter((c) => !c.mastered || c.nextReviewAt <= now).length;
              const mastered = deck.flashcards.filter((c) => c.mastered).length;
              const isConfirmingDelete = confirmDeleteId === deck.id;

              return (
                <article
                  key={deck.id}
                  className="group flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden transition-colors hover:border-[#CBD5E1]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDeck(deck.id)}
                    className="text-left focus-visible:outline-offset-[-2px]"
                  >
                    <DeckCover deck={deck} />
                  </button>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                      <span>
                        {deck.subject}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        {formatRelativeTime(deck.updatedAt)}
                      </span>
                      {decks.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isConfirmingDelete) {
                              onDeleteDeck(deck.id);
                              setConfirmDeleteId(null);
                            } else {
                              setConfirmDeleteId(deck.id);
                            }
                          }}
                          onBlur={() => setConfirmDeleteId(null)}
                          aria-label={isConfirmingDelete ? `Confirm delete ${deck.title}` : `Delete ${deck.title}`}
                          className={`text-xs transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                            isConfirmingDelete
                              ? 'text-[#B91C1C] font-medium'
                              : 'text-[#9CA3AF] hover:text-[#B91C1C]'
                          }`}
                        >
                          {isConfirmingDelete ? (
                            'Confirm delete'
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDeck(deck.id)}
                      className="text-left mt-2"
                    >
                      <h2 className="font-display text-xl font-semibold text-[#111827] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                        {deck.title}
                      </h2>
                    </button>

                    <p className="text-sm text-[#4B5563] leading-relaxed mt-2 line-clamp-2 flex-1">
                      {deck.summary}
                    </p>

                    <div className="mt-4 pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#4B5563] tabular-nums">
                        {deck.flashcards.length} cards
                        <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1]">
                          ·
                        </span>
                        {due > 0 ? `${due} due` : `${mastered} mastered`}
                        {deck.lastQuizScore && (
                          <>
                            <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1]">
                              ·
                            </span>
                            Quiz {Math.round((deck.lastQuizScore.correct / deck.lastQuizScore.total) * 100)}%
                          </>
                        )}
                      </span>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenFlashcards(deck.id)}
                          className="font-medium text-[#4B5563] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
                        >
                          Cards
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenQuiz(deck.id)}
                          className="font-medium text-[#4B5563] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
                        >
                          Quiz
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
