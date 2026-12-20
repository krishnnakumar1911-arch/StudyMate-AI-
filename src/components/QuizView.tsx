import {useEffect, useState} from 'react';
import {Check, Loader2, RefreshCw, X} from 'lucide-react';
import {generateQuiz} from '../services/studyApi';
import type {QuizDifficulty, QuizQuestion, StudyDeck} from '../types';

interface QuizViewProps {
  decks: StudyDeck[];
  activeDeck: StudyDeck;
  onSelectDeck: (deckId: string) => void;
  onReplaceQuiz: (deckId: string, questions: QuizQuestion[]) => void;
  onRecordScore: (deckId: string, correct: number, total: number, difficulty: QuizDifficulty) => void;
  onAddCardsFromMissed: (deckId: string, cards: Array<{front: string; back: string; hint: string}>) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function QuizView({
  decks,
  activeDeck,
  onSelectDeck,
  onReplaceQuiz,
  onRecordScore,
  onAddCardsFromMissed,
}: QuizViewProps) {
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Standard');
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [savedMissed, setSavedMissed] = useState(false);

  useEffect(() => {
    setStarted(false);
    setFinished(false);
    setCurrentIndex(0);
    setAnswers({});
    setSavedMissed(false);
    setError(null);
    setNotice(null);
  }, [activeDeck.id]);

  const questions = activeDeck.quizQuestions;
  const current = questions[currentIndex];

  const handleGenerateNew = async () => {
    setGenerating(true);
    setError(null);
    setNotice(null);
    try {
      const fresh = await generateQuiz({
        title: activeDeck.title,
        subject: activeDeck.subject,
        notes: activeDeck.notes || activeDeck.summary,
        difficulty,
        count,
      });
      if (fresh.length === 0) {
        setError('No quiz questions returned. Try adding more detail to your notes.');
        return;
      }
      const withIds: QuizQuestion[] = fresh.map((q, idx) => ({
        id: `qz-${Date.now()}-${idx}`,
        ...q,
      }));
      onReplaceQuiz(activeDeck.id, withIds);
      setAnswers({});
      setCurrentIndex(0);
      setFinished(false);
      setSavedMissed(false);
      setStarted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (answers[currentIndex] !== undefined) return;
    setAnswers((prev) => ({...prev, [currentIndex]: optionIndex}));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      const correct = questions.reduce(
        (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
        0
      );
      onRecordScore(activeDeck.id, correct, questions.length, difficulty);
      setFinished(true);
    }
  };

  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const missedQuestions = questions.filter((q, idx) => answers[idx] !== q.correctIndex);

  const handleSaveMissedAsCards = () => {
    if (missedQuestions.length === 0 || savedMissed) return;
    onAddCardsFromMissed(
      activeDeck.id,
      missedQuestions.map((q) => ({
        front: q.prompt,
        back: `${q.options[q.correctIndex]} — ${q.explanation}`,
        hint: `Review from ${activeDeck.title} practice quiz.`,
      }))
    );
    setSavedMissed(true);
    setNotice(`Added ${missedQuestions.length} missed questions as flashcards.`);
  };

  return (
    <div className="max-w-[820px] mx-auto px-6 md:px-10 py-8 md:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <select
              aria-label="Select study deck for quiz"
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
            {activeDeck.lastQuizScore && (
              <span className="text-xs text-[#6B7280] tabular-nums">
                Last score: {activeDeck.lastQuizScore.correct}/{activeDeck.lastQuizScore.total}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#111827]">
            Practice quiz
          </h1>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {notice && (
        <div className="px-4 py-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46]">
          {notice}
        </div>
      )}

      {/* Setup Screen */}
      {!started && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 md:p-8 space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-semibold text-[#111827]">
              {activeDeck.title}
            </h2>
            <p className="text-sm text-[#4B5563]">
              Take the saved {questions.length}-question quiz right away, or generate a fresh set calibrated to your target difficulty.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#F1F5F9]">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#4B5563]">Difficulty</p>
              <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg">
                {(['Foundational', 'Standard', 'Challenging'] as QuizDifficulty[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      difficulty === lvl
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#4B5563]">Questions</p>
              <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg">
                {[4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums ${
                      count === n
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {questions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStarted(true);
                  setFinished(false);
                  setAnswers({});
                  setCurrentIndex(0);
                }}
                className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
              >
                Start Saved Quiz ({questions.length})
              </button>
            )}
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#111827] hover:bg-[#F9FAFB] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              {generating ? 'Generating quiz...' : 'Generate New Quiz'}
            </button>
          </div>
        </div>
      )}

      {/* Active Question View */}
      {started && !finished && current && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 md:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#6B7280] tabular-nums">
              <span>
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span>{difficulty}</span>
            </div>
            <div className="h-1.5 w-full bg-[#E5E7EB] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] transition-[width] duration-200"
                style={{width: `${((currentIndex + (answers[currentIndex] !== undefined ? 1 : 0)) / questions.length) * 100}%`}}
              />
            </div>
          </div>

          <h2 className="font-display text-2xl font-semibold text-[#111827] leading-snug">
            {current.prompt}
          </h2>

          <div className="space-y-2.5">
            {current.options.map((option, optIdx) => {
              const chosen = answers[currentIndex];
              const isAnswered = chosen !== undefined;
              const isCorrect = optIdx === current.correctIndex;
              const isSelected = optIdx === chosen;

              let cls = 'bg-white border-[#E5E7EB] text-[#111827] hover:border-[#94A3B8] hover:bg-[#F8FAFC]';
              if (isAnswered) {
                if (isCorrect) {
                  cls = 'bg-[#ECFDF5] border-[#059669] text-[#065F46]';
                } else if (isSelected) {
                  cls = 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]';
                } else {
                  cls = 'bg-white border-[#E5E7EB] text-[#6B7280] opacity-75';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-start gap-3 ${cls}`}
                >
                  <span className="font-mono text-xs font-medium mt-0.5 shrink-0 w-5">
                    {OPTION_LETTERS[optIdx]}.
                  </span>
                  <span className="flex-1 text-sm leading-relaxed">{option}</span>
                  {isAnswered && isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium shrink-0">
                      <Check className="w-4 h-4" /> Correct
                    </span>
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium shrink-0">
                      <X className="w-4 h-4" /> Incorrect
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {answers[currentIndex] !== undefined && (
            <div className="pt-4 border-t border-[#E5E7EB] space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#111827]">Explanation</p>
                <p className="text-sm leading-relaxed text-[#374151]">{current.explanation}</p>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStarted(false)}
                  className="text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                >
                  Exit quiz
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors"
                >
                  {currentIndex < questions.length - 1 ? 'Next Question' : 'View Results'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results View */}
      {started && finished && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 md:p-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
            <div>
              <p className="text-xs font-medium text-[#6B7280]">Quiz complete · {difficulty}</p>
              <p className="font-display text-4xl font-semibold text-[#111827] tabular-nums mt-1">
                {correctCount} / {questions.length}
                <span className="text-lg font-sans font-normal text-[#6B7280] ml-2">
                  ({Math.round((correctCount / questions.length) * 100)}%)
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {missedQuestions.length > 0 && !savedMissed && (
                <button
                  type="button"
                  onClick={handleSaveMissedAsCards}
                  className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                >
                  Save Missed as Cards ({missedQuestions.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setCurrentIndex(0);
                  setFinished(false);
                  setSavedMissed(false);
                }}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
              >
                Retake
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerateNew}
                className="px-4 py-2 rounded-lg border border-[#E5E7EB] text-xs font-medium text-[#111827] hover:bg-[#F9FAFB] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {generating ? 'Generating...' : 'New Quiz'}
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {questions.map((q, idx) => {
              const userIdx = answers[idx];
              const isCorrect = userIdx === q.correctIndex;
              return (
                <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#111827]">
                      <span className="font-mono text-xs text-[#6B7280] mr-2 tabular-nums">
                        0{idx + 1}.
                      </span>
                      {q.prompt}
                    </p>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Missed'}
                    </span>
                  </div>
                  {!isCorrect && (
                    <p className="text-xs text-[#B91C1C]">
                      Your answer: {userIdx !== undefined ? q.options[userIdx] : 'Skipped'}
                    </p>
                  )}
                  <p className="text-xs text-[#047857]">
                    Answer: {q.options[q.correctIndex]}
                  </p>
                  <p className="text-xs text-[#4B5563] leading-relaxed">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
