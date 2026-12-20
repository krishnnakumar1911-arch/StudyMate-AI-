import {useCallback, useEffect, useMemo, useState} from 'react';
import {ChevronLeft, ChevronRight, Lightbulb, Loader2, Plus, RotateCcw, Trash2} from 'lucide-react';
import {generateFlashcards} from '../services/studyApi';
import type {Flashcard, RatingQuality, StudyDeck} from '../types';

type CardFilter = 'all' | 'due' | 'mastered';

interface FlashcardsViewProps {
  decks: StudyDeck[];
  activeDeck: StudyDeck;
  onSelectDeck: (deckId: string) => void;
  onRateCard: (deckId: string, cardId: string, quality: RatingQuality) => void;
  onAddCards: (deckId: string, cards: Array<{front: string; back: string; hint: string}>) => void;
  onDeleteCard: (deckId: string, cardId: string) => void;
}

export function FlashcardsView({
  decks,
  activeDeck,
  onSelectDeck,
  onRateCard,
  onAddCards,
  onDeleteCard,
}: FlashcardsViewProps) {
  const [filter, setFilter] = useState<CardFilter>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newHint, setNewHint] = useState('');
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState<{tone: 'ok' | 'error'; text: string} | null>(null);

  const now = Date.now();
  const visibleCards = useMemo<Flashcard[]>(() => {
    if (filter === 'due') {
      return activeDeck.flashcards.filter((c) => !c.mastered || c.nextReviewAt <= now);
    }
    if (filter === 'mastered') {
      return activeDeck.flashcards.filter((c) => c.mastered);
    }
    return activeDeck.flashcards;
  }, [activeDeck.flashcards, filter, now]);

  const safeIndex = visibleCards.length === 0 ? 0 : Math.min(index, visibleCards.length - 1);
  const currentCard = visibleCards[safeIndex];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
    setShowHint(false);
    setFeedback(null);
  }, [activeDeck.id, filter]);

  const goTo = useCallback(
    (nextIdx: number) => {
      if (visibleCards.length === 0) return;
      const wrapped = (nextIdx + visibleCards.length) % visibleCards.length;
      setIndex(wrapped);
      setFlipped(false);
      setShowHint(false);
    },
    [visibleCards.length]
  );

  const handleRate = useCallback(
    (quality: RatingQuality) => {
      if (!currentCard) return;
      onRateCard(activeDeck.id, currentCard.id, quality);
      setFlipped(false);
      setShowHint(false);
      if (visibleCards.length > 1) {
        setIndex((prev) => (prev + 1) % visibleCards.length);
      }
    },
    [activeDeck.id, currentCard, onRateCard, visibleCards.length]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (!currentCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        goTo(safeIndex + 1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        goTo(safeIndex - 1);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        const map: Record<string, RatingQuality> = {
          '1': 'again',
          '2': 'hard',
          '3': 'good',
          '4': 'easy',
        };
        handleRate(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, goTo, handleRate, safeIndex]);

  const handleSaveNewCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    onAddCards(activeDeck.id, [
      {front: newFront.trim(), back: newBack.trim(), hint: newHint.trim()},
    ]);
    setNewFront('');
    setNewBack('');
    setNewHint('');
    setAdding(false);
    setFeedback({tone: 'ok', text: 'Card added to deck.'});
  };

  const handleGenerateMore = async () => {
    setGenerating(true);
    setFeedback(null);
    try {
      const cards = await generateFlashcards({
        title: activeDeck.title,
        subject: activeDeck.subject,
        notes: activeDeck.notes || activeDeck.summary,
        count: 5,
        existingFronts: activeDeck.flashcards.map((c) => c.front),
      });
      if (cards.length === 0) {
        setFeedback({tone: 'error', text: 'No new cards returned.'});
        return;
      }
      onAddCards(activeDeck.id, cards);
      setFeedback({tone: 'ok', text: `Generated and added ${cards.length} new flashcards.`});
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Failed to generate flashcards.',
      });
    } finally {
      setGenerating(false);
    }
  };

  const masteredCount = activeDeck.flashcards.filter((c) => c.mastered).length;
  const dueCount = activeDeck.flashcards.filter((c) => !c.mastered || c.nextReviewAt <= now).length;
  const masteryPct =
    activeDeck.flashcards.length > 0
      ? Math.round((masteredCount / activeDeck.flashcards.length) * 100)
      : 0;

  return (
    <div className="max-w-[960px] mx-auto px-6 md:px-10 py-8 md:py-10 space-y-8">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <select
              aria-label="Select study deck for flashcards"
              value={activeDeck.id}
              onChange={(e) => onSelectDeck(e.target.value)}
              className="text-xs font-medium text-[#374151] bg-white border border-[#E5E7EB] rounded-lg px-2.5 py-1.5 focus:border-[#1D4ED8] focus:outline-none"
            >
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <span className="text-xs text-[#6B7280] tabular-nums">
              {masteredCount} of {activeDeck.flashcards.length} mastered ({masteryPct}%)
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#111827]">
            Flashcard review
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Card
          </button>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateMore}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {generating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Generate with AI
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 w-full rounded-full bg-[#E5E7EB] overflow-hidden">
        <div
          className="h-full bg-[#047857] transition-[width] duration-300"
          style={{width: `${masteryPct}%`}}
        />
      </div>

      {/* Filter segmented control */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg">
          {(
            [
              {id: 'all', label: `All (${activeDeck.flashcards.length})`},
              {id: 'due', label: `Due (${dueCount})`},
              {id: 'mastered', label: `Mastered (${masteredCount})`},
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                filter === item.id
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#6B7280] hidden sm:block">
          <span className="font-mono">Space</span> to flip
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <span className="font-mono">1–4</span> to rate
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <span className="font-mono">← / →</span> to step
        </p>
      </div>

      {feedback && (
        <div
          className={`px-4 py-2.5 rounded-lg text-sm flex items-center justify-between ${
            feedback.tone === 'ok'
              ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
              : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Inline Add Card Form */}
      {adding && (
        <form
          onSubmit={handleSaveNewCard}
          className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-[#111827]">New flashcard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-fc-front" className="block text-xs font-medium text-[#4B5563] mb-1">
                Front (Question)
              </label>
              <textarea
                id="new-fc-front"
                required
                rows={3}
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="Ask one focused question..."
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="new-fc-back" className="block text-xs font-medium text-[#4B5563] mb-1">
                Back (Answer)
              </label>
              <textarea
                id="new-fc-back"
                required
                rows={3}
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="Write a concise, memorable answer..."
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="new-fc-hint" className="block text-xs font-medium text-[#4B5563] mb-1">
              Optional hint
            </label>
            <input
              id="new-fc-hint"
              type="text"
              value={newHint}
              onChange={(e) => setNewHint(e.target.value)}
              placeholder="A brief nudge without revealing the answer..."
              className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-4 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF]"
            >
              Save Card
            </button>
          </div>
        </form>
      )}

      {/* Active Flip Card Stage */}
      {!currentCard ? (
        <div className="bg-white border border-[#E5E7EB] rounded-xl py-16 px-6 text-center space-y-3">
          <p className="font-display text-2xl text-[#111827]">
            {filter === 'due' ? 'All caught up on due cards' : 'No cards in this view'}
          </p>
          <p className="text-sm text-[#6B7280]">
            {filter === 'due'
              ? 'Switch to All to keep practicing, or generate fresh cards with AI.'
              : 'Add a card manually or let AI generate active-recall cards from your notes.'}
          </p>
          {filter !== 'all' && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-2 px-4 py-2 rounded-lg border border-[#E5E7EB] text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
            >
              View all cards
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flashcard-scene w-full h-[320px] sm:h-[340px]">
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Show question side' : 'Reveal answer'}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setFlipped((f) => !f);
              }}
              className={`flashcard-inner ${flipped ? 'is-flipped' : ''}`}
            >
              {/* Front */}
              <div className="flashcard-face bg-white border border-[#E5E7EB] rounded-2xl p-8 md:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#6B7280]">
                  <span>
                    Question · Card {safeIndex + 1} of {visibleCards.length}
                  </span>
                  <span>
                    {currentCard.mastered ? 'Mastered' : 'In review'}
                  </span>
                </div>

                <div className="text-center max-w-xl mx-auto">
                  <p className="font-display text-2xl sm:text-[28px] leading-snug text-[#111827]">
                    {currentCard.front}
                  </p>
                  {showHint && currentCard.hint && (
                    <p className="text-sm text-[#4B5563] mt-4 italic">
                      Hint: {currentCard.hint}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-[#6B7280]">
                  {currentCard.hint ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHint((h) => !h);
                      }}
                      className="inline-flex items-center gap-1.5 font-medium text-[#1D4ED8] hover:underline"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {showHint ? 'Hide hint' : 'Show hint'}
                    </button>
                  ) : (
                    <span />
                  )}
                  <span>Click card to reveal answer</span>
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back bg-[#F8FAFC] border border-[#CBD5E1] rounded-2xl p-8 md:p-10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span>
                    Answer · Card {safeIndex + 1} of {visibleCards.length}
                  </span>
                  <span className="tabular-nums">
                    Interval: {currentCard.intervalDays === 0 ? 'New' : `${currentCard.intervalDays}d`}
                  </span>
                </div>

                <div className="text-center max-w-xl mx-auto">
                  <p className="text-lg sm:text-xl leading-relaxed text-[#111827] font-medium">
                    {currentCard.back}
                  </p>
                </div>

                <div className="flex items-center justify-center text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rate recall below or click to flip back
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          {flipped ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  {quality: 'again', label: 'Again', sub: 'Repeat now', tone: 'text-[#B91C1C] border-[#FECACA] hover:bg-[#FEF2F2]'},
                  {quality: 'hard', label: 'Hard', sub: '1 day', tone: 'text-[#B45309] border-[#FDE68A] hover:bg-[#FFFBEB]'},
                  {quality: 'good', label: 'Good', sub: currentCard.reps >= 1 ? `${Math.max(3, Math.round(currentCard.intervalDays * currentCard.ease))} days` : '3 days', tone: 'text-[#1D4ED8] border-[#BFDBFE] hover:bg-[#EFF6FF]'},
                  {quality: 'easy', label: 'Easy', sub: 'Mastered · 6d+', tone: 'text-[#047857] border-[#A7F3D0] hover:bg-[#ECFDF5]'},
                ] as const
              ).map((btn, i) => (
                <button
                  key={btn.quality}
                  type="button"
                  onClick={() => handleRate(btn.quality)}
                  className={`py-3 px-3 rounded-xl bg-white border text-center transition-colors ${btn.tone}`}
                >
                  <span className="block text-sm font-semibold">
                    {btn.label} <span className="font-mono text-xs opacity-60">({i + 1})</span>
                  </span>
                  <span className="block text-xs text-[#6B7280] mt-0.5 tabular-nums">{btn.sub}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                disabled={visibleCards.length <= 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="px-6 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors"
              >
                Reveal Answer
              </button>

              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                disabled={visibleCards.length <= 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] disabled:opacity-40 transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Subtle delete current card */}
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => onDeleteCard(activeDeck.id, currentCard.id)}
              className="inline-flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-[#B91C1C] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove this card
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
