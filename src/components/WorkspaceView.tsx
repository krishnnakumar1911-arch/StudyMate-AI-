import {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  ChevronRight,
  ImagePlus,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {fileToBase64, generateFlashcards, generateQuiz, generateStudyGuide, streamTutorChat} from '../services/studyApi';
import type {ChatMessage, StudyDeck, StudySessionLog, TutorMode} from '../types';
import {FocusTimer} from './FocusTimer';
import {TutorPanel} from './TutorPanel';

type StageTab = 'guide' | 'notes' | 'focus';

interface WorkspaceViewProps {
  decks: StudyDeck[];
  activeDeck: StudyDeck;
  sessions: StudySessionLog[];
  queuedTutorPrompt?: string | null;
  onClearQueuedPrompt?: () => void;
  onSelectDeck: (deckId: string) => void;
  onUpdateDeck: (deckId: string, updater: (deck: StudyDeck) => StudyDeck) => void;
  onOpenFlashcards: () => void;
  onOpenQuiz: () => void;
  onLogSession: (deckId: string, deckTitle: string, minutes: number) => void;
}

export function WorkspaceView({
  decks,
  activeDeck,
  sessions,
  queuedTutorPrompt,
  onClearQueuedPrompt,
  onSelectDeck,
  onUpdateDeck,
  onOpenFlashcards,
  onOpenQuiz,
  onLogSession,
}: WorkspaceViewProps) {
  const [stageTab, setStageTab] = useState<StageTab>('guide');
  const [notesDraft, setNotesDraft] = useState(activeDeck.notes);
  const [titleDraft, setTitleDraft] = useState(activeDeck.title);
  const [subjectDraft, setSubjectDraft] = useState(activeDeck.subject);
  const [tutorMode, setTutorMode] = useState<TutorMode>('explain');
  const [streaming, setStreaming] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState<'guide' | 'cards' | 'quiz' | 'image' | null>(null);
  const [feedback, setFeedback] = useState<{tone: 'ok' | 'error'; text: string} | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (queuedTutorPrompt) {
      setPendingPrompt(queuedTutorPrompt);
      onClearQueuedPrompt?.();
    }
  }, [queuedTutorPrompt, onClearQueuedPrompt]);

  useEffect(() => {
    setNotesDraft(activeDeck.notes);
    setTitleDraft(activeDeck.title);
    setSubjectDraft(activeDeck.subject);
    setFeedback(null);
    setTutorError(null);
  }, [activeDeck.id]);

  const persistNotesIfDirty = () => {
    if (
      notesDraft !== activeDeck.notes ||
      titleDraft.trim() !== activeDeck.title ||
      subjectDraft.trim() !== activeDeck.subject
    ) {
      onUpdateDeck(activeDeck.id, (d) => ({
        ...d,
        title: titleDraft.trim() || d.title,
        subject: subjectDraft.trim() || d.subject,
        notes: notesDraft,
        updatedAt: Date.now(),
      }));
    }
  };

  const handleRebuildGuide = async () => {
    if (!notesDraft.trim()) {
      setFeedback({tone: 'error', text: 'Add source notes before building a study guide.'});
      return;
    }
    persistNotesIfDirty();
    setAiBusy('guide');
    setFeedback(null);
    try {
      const guide = await generateStudyGuide({
        title: titleDraft.trim() || activeDeck.title,
        subject: subjectDraft.trim() || activeDeck.subject,
        notes: notesDraft,
      });
      onUpdateDeck(activeDeck.id, (d) => ({
        ...d,
        title: titleDraft.trim() || guide.title || d.title,
        subject: subjectDraft.trim() || guide.subject || d.subject,
        summary: guide.summary,
        keyConcepts: guide.keyConcepts.map((c, idx) => ({
          id: `c-${Date.now()}-${idx}`,
          term: c.term,
          definition: c.definition,
          example: c.example,
        })),
        keyFormulasOrFacts: guide.keyFormulasOrFacts,
        reviewQuestions: guide.reviewQuestions,
        updatedAt: Date.now(),
      }));
      setStageTab('guide');
      setFeedback({tone: 'ok', text: 'Study guide refreshed from your latest notes.'});
    } catch (err) {
      setFeedback({tone: 'error', text: err instanceof Error ? err.message : 'Failed to build guide.'});
    } finally {
      setAiBusy(null);
    }
  };

  const handleImageUpload = async (file: File) => {
    setAiBusy('image');
    setFeedback(null);
    try {
      const {base64, mimeType} = await fileToBase64(file);
      const guide = await generateStudyGuide({
        title: titleDraft.trim() || activeDeck.title,
        subject: subjectDraft.trim() || activeDeck.subject,
        notes: notesDraft,
        imageBase64: base64,
        imageMimeType: mimeType,
      });
      const mergedNotes = guide.extractedNotes
        ? `${notesDraft.trim()}\n\n--- From uploaded image (${file.name}) ---\n${guide.extractedNotes}`.trim()
        : notesDraft;
      setNotesDraft(mergedNotes);
      onUpdateDeck(activeDeck.id, (d) => ({
        ...d,
        notes: mergedNotes,
        summary: guide.summary || d.summary,
        keyConcepts: guide.keyConcepts.map((c, idx) => ({
          id: `c-${Date.now()}-${idx}`,
          term: c.term,
          definition: c.definition,
          example: c.example,
        })),
        keyFormulasOrFacts: guide.keyFormulasOrFacts,
        reviewQuestions: guide.reviewQuestions,
        updatedAt: Date.now(),
      }));
      setStageTab('guide');
      setFeedback({tone: 'ok', text: `Analyzed ${file.name} and updated your notes & study guide.`});
    } catch (err) {
      setFeedback({tone: 'error', text: err instanceof Error ? err.message : 'Failed to analyze image.'});
    } finally {
      setAiBusy(null);
    }
  };

  const handleGenerateCards = async () => {
    persistNotesIfDirty();
    setAiBusy('cards');
    setFeedback(null);
    try {
      const cards = await generateFlashcards({
        title: activeDeck.title,
        subject: activeDeck.subject,
        notes: notesDraft || activeDeck.summary,
        count: 5,
        existingFronts: activeDeck.flashcards.map((c) => c.front),
      });
      if (cards.length === 0) {
        setFeedback({tone: 'error', text: 'No new flashcards were returned. Try adding more notes.'});
        return;
      }
      const now = Date.now();
      onUpdateDeck(activeDeck.id, (d) => ({
        ...d,
        flashcards: [
          ...d.flashcards,
          ...cards.map((c, idx) => ({
            id: `fc-${now}-${idx}`,
            front: c.front,
            back: c.back,
            hint: c.hint || '',
            intervalDays: 0,
            ease: 2.5,
            reps: 0,
            nextReviewAt: now - 1000,
            mastered: false,
          })),
        ],
        updatedAt: now,
      }));
      setFeedback({tone: 'ok', text: `Added ${cards.length} new flashcards to this deck.`});
    } catch (err) {
      setFeedback({tone: 'error', text: err instanceof Error ? err.message : 'Failed to generate flashcards.'});
    } finally {
      setAiBusy(null);
    }
  };

  const handleGenerateQuiz = async () => {
    persistNotesIfDirty();
    setAiBusy('quiz');
    setFeedback(null);
    try {
      const questions = await generateQuiz({
        title: activeDeck.title,
        subject: activeDeck.subject,
        notes: notesDraft || activeDeck.summary,
        difficulty: 'Standard',
        count: 5,
      });
      if (questions.length === 0) {
        setFeedback({tone: 'error', text: 'No quiz questions were returned. Try adding more notes.'});
        return;
      }
      onUpdateDeck(activeDeck.id, (d) => ({
        ...d,
        quizQuestions: questions.map((q, idx) => ({
          id: `qz-${Date.now()}-${idx}`,
          ...q,
        })),
        updatedAt: Date.now(),
      }));
      setFeedback({tone: 'ok', text: `Generated a fresh ${questions.length}-question quiz.`});
    } catch (err) {
      setFeedback({tone: 'error', text: err instanceof Error ? err.message : 'Failed to generate quiz.'});
    } finally {
      setAiBusy(null);
    }
  };

  const handleSendTutor = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `m-u-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: Date.now(),
    };
    const assistantId = `m-a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      mode: tutorMode,
      createdAt: Date.now() + 1,
    };

    const nextHistory = [...activeDeck.chatHistory, userMsg];
    setTutorError(null);
    setStreaming(true);

    onUpdateDeck(activeDeck.id, (d) => ({
      ...d,
      chatHistory: [...d.chatHistory, userMsg, assistantPlaceholder],
    }));

    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = '';
    try {
      await streamTutorChat(
        {
          deckTitle: activeDeck.title,
          subject: activeDeck.subject,
          notes: notesDraft || activeDeck.notes,
          summary: activeDeck.summary,
          mode: tutorMode,
          messages: nextHistory.map((m) => ({role: m.role, content: m.content})),
        },
        (chunk) => {
          accumulated += chunk;
          onUpdateDeck(activeDeck.id, (d) => ({
            ...d,
            chatHistory: d.chatHistory.map((m) =>
              m.id === assistantId ? {...m, content: accumulated} : m
            ),
          }));
        },
        controller.signal
      );
    } catch (err) {
      if ((err as {name?: string}).name === 'AbortError') return;
      const msg = err instanceof Error ? err.message : 'Tutor connection interrupted.';
      setTutorError(msg);
      if (!accumulated) {
        onUpdateDeck(activeDeck.id, (d) => ({
          ...d,
          chatHistory: d.chatHistory.filter((m) => m.id !== assistantId),
        }));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStopTutor = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const handleClearTutor = () => {
    abortRef.current?.abort();
    setStreaming(false);
    setTutorError(null);
    onUpdateDeck(activeDeck.id, (d) => ({...d, chatHistory: []}));
  };

  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-6 md:py-8 space-y-6">
      {/* Compact Deck Switcher & Quick Links */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-3 min-w-0">
          <label htmlFor="workspace-deck-select" className="text-xs font-medium text-[#6B7280] shrink-0">
            Study set
          </label>
          <select
            id="workspace-deck-select"
            value={activeDeck.id}
            onChange={(e) => onSelectDeck(e.target.value)}
            className="text-sm font-semibold text-[#111827] bg-white border border-[#E5E7EB] rounded-lg px-3 py-1.5 max-w-xs truncate focus:border-[#1D4ED8] focus:outline-none"
          >
            {decks.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} ({d.subject})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4 text-sm shrink-0">
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="inline-flex items-center gap-1 font-medium text-[#374151] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            Flashcards ({activeDeck.flashcards.length})
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="inline-flex items-center gap-1 font-medium text-[#374151] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            Quiz ({activeDeck.quizQuestions.length})
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Stage (~62%) */}
        <section className="lg:col-span-7 xl:col-span-8 space-y-6">
          <header className="space-y-2">
            <p className="text-xs font-medium text-[#6B7280]">
              {activeDeck.subject}
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              {activeDeck.keyConcepts.length} core concepts
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              {activeDeck.flashcards.length} flashcards
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-[#111827] leading-tight">
              {activeDeck.title}
            </h1>
          </header>

          {/* Segmented Stage Controls & Action Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg w-fit">
              {(
                [
                  {id: 'guide', label: 'Study Guide'},
                  {id: 'notes', label: 'Source Notes'},
                  {id: 'focus', label: 'Focus Timer'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (stageTab === 'notes') persistNotesIfDirty();
                    setStageTab(tab.id);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    stageTab === tab.id
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={aiBusy !== null}
                onClick={handleGenerateCards}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {aiBusy === 'cards' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                + Generate Cards
              </button>
              <button
                type="button"
                disabled={aiBusy !== null}
                onClick={handleGenerateQuiz}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {aiBusy === 'quiz' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Rebuild Quiz
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`px-4 py-2.5 rounded-lg text-sm flex items-center justify-between gap-3 ${
                feedback.tone === 'ok'
                  ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                  : 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]'
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-xs font-medium opacity-80 hover:opacity-100 whitespace-nowrap"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Stage Surface */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 md:p-8">
            {stageTab === 'guide' && (
              <div className="space-y-8">
                {/* Summary */}
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#111827] mb-2">
                    Overview
                  </h2>
                  <p className="text-[15px] leading-[1.7] text-[#374151] max-w-[70ch]">
                    {activeDeck.summary}
                  </p>
                </div>

                {/* Key Concepts */}
                <div className="border-t border-[#E5E7EB] pt-7">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h2 className="font-display text-lg font-semibold text-[#111827]">
                      Core concepts
                    </h2>
                    <span className="text-xs text-[#6B7280]">Click any concept to ask the tutor</span>
                  </div>
                  <div className="divide-y divide-[#F1F5F9]">
                    {activeDeck.keyConcepts.map((concept) => (
                      <div key={concept.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1 max-w-[62ch]">
                          <h3 className="text-[15px] font-semibold text-[#111827]">
                            {concept.term}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#374151]">
                            {concept.definition}
                          </p>
                          {concept.example && (
                            <p className="text-xs leading-relaxed text-[#6B7280]">
                              Example: {concept.example}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingPrompt(
                              `Explain "${concept.term}" clearly with a concrete example and how it connects to ${activeDeck.title}.`
                            )
                          }
                          className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 self-start pt-0.5"
                        >
                          Ask tutor
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Formulas / High-Yield Facts */}
                {activeDeck.keyFormulasOrFacts.length > 0 && (
                  <div className="border-t border-[#E5E7EB] pt-7">
                    <h2 className="font-display text-lg font-semibold text-[#111827] mb-3">
                      Key formulas & facts
                    </h2>
                    <ul className="space-y-2.5">
                      {activeDeck.keyFormulasOrFacts.map((item, idx) => (
                        <li
                          key={idx}
                          className="font-mono text-[13px] leading-relaxed text-[#0F172A] bg-[#F8FAFC] px-4 py-2.5 rounded-lg"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Self-check Questions */}
                {activeDeck.reviewQuestions.length > 0 && (
                  <div className="border-t border-[#E5E7EB] pt-7">
                    <h2 className="font-display text-lg font-semibold text-[#111827] mb-3">
                      Self-check questions
                    </h2>
                    <ol className="divide-y divide-[#F1F5F9]">
                      {activeDeck.reviewQuestions.map((q, idx) => (
                        <li
                          key={idx}
                          className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <p className="text-sm leading-relaxed text-[#374151]">
                            <span className="font-mono text-xs text-[#6B7280] mr-2 tabular-nums">
                              0{idx + 1}.
                            </span>
                            {q}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingPrompt(`Help me work through this question: "${q}"`)
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 pt-0.5"
                          >
                            Practice
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {stageTab === 'notes' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="deck-title-input" className="block text-xs font-medium text-[#4B5563] mb-1.5">
                      Title
                    </label>
                    <input
                      id="deck-title-input"
                      type="text"
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onBlur={persistNotesIfDirty}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E7EB] text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="deck-subject-input" className="block text-xs font-medium text-[#4B5563] mb-1.5">
                      Subject
                    </label>
                    <input
                      id="deck-subject-input"
                      type="text"
                      value={subjectDraft}
                      onChange={(e) => setSubjectDraft(e.target.value)}
                      onBlur={persistNotesIfDirty}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E7EB] text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="deck-notes-area" className="text-xs font-medium text-[#4B5563]">
                      Lecture or textbook notes
                    </label>
                    <span className="text-xs text-[#6B7280] tabular-nums">
                      {notesDraft.length.toLocaleString()} chars · Saved on blur
                    </span>
                  </div>
                  <textarea
                    id="deck-notes-area"
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    onBlur={persistNotesIfDirty}
                    rows={14}
                    placeholder="Paste lecture notes, key definitions, or outlines here..."
                    className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-4 py-3 text-sm leading-relaxed text-[#111827] font-mono focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={aiBusy !== null}
                      onClick={handleRebuildGuide}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      {aiBusy === 'guide' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      Rebuild Study Guide
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleImageUpload(file);
                          e.target.value = '';
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={aiBusy !== null}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#111827] hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      {aiBusy === 'image' ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ImagePlus className="w-4 h-4" />
                      )}
                      Scan Note Photo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {stageTab === 'focus' && (
              <FocusTimer
                deckId={activeDeck.id}
                deckTitle={activeDeck.title}
                sessions={sessions}
                onLogSession={(minutes) => onLogSession(activeDeck.id, activeDeck.title, minutes)}
              />
            )}
          </div>
        </section>

        {/* Right AI Tutor Deck (~38%) */}
        <div className="lg:col-span-5 xl:col-span-4">
          <TutorPanel
            deckTitle={activeDeck.title}
            messages={activeDeck.chatHistory}
            mode={tutorMode}
            streaming={streaming}
            error={tutorError}
            pendingPrompt={pendingPrompt}
            onConsumePendingPrompt={() => setPendingPrompt(null)}
            onModeChange={setTutorMode}
            onSend={handleSendTutor}
            onStop={handleStopTutor}
            onClear={handleClearTutor}
          />
        </div>
      </div>
    </div>
  );
}
