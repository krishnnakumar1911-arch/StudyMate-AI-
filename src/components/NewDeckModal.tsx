import {useRef, useState} from 'react';
import {ImagePlus, Loader2, X} from 'lucide-react';
import {fileToBase64, generateFlashcards, generateQuiz, generateStudyGuide} from '../services/studyApi';
import type {StudyDeck} from '../types';

type CreateMode = 'notes' | 'topic' | 'photo';

interface NewDeckModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (deck: StudyDeck) => void;
}

export function NewDeckModal({open, onClose, onCreated}: NewDeckModalProps) {
  const [mode, setMode] = useState<CreateMode>('notes');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [topic, setTopic] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const resetForm = () => {
    setTitle('');
    setSubject('');
    setNotes('');
    setTopic('');
    setImageFile(null);
    setError(null);
    setStatusLabel('');
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'notes' && !notes.trim()) {
      setError('Please paste some lecture notes or switch to From Topic.');
      return;
    }
    if (mode === 'topic' && !topic.trim()) {
      setError('Please enter a topic to generate a study set.');
      return;
    }
    if (mode === 'photo' && !imageFile) {
      setError('Please select a photo of your notes or slides.');
      return;
    }

    setSubmitting(true);
    try {
      setStatusLabel('Building study guide...');
      let imageBase64: string | undefined;
      let imageMimeType: string | undefined;
      if (mode === 'photo' && imageFile) {
        const encoded = await fileToBase64(imageFile);
        imageBase64 = encoded.base64;
        imageMimeType = encoded.mimeType;
      }

      const guide = await generateStudyGuide({
        title: title.trim() || undefined,
        subject: subject.trim() || undefined,
        notes: mode === 'notes' ? notes.trim() : undefined,
        topic: mode === 'topic' ? topic.trim() : undefined,
        imageBase64,
        imageMimeType,
      });

      const resolvedTitle = title.trim() || guide.title || topic.trim() || 'Untitled Study Set';
      const resolvedSubject = subject.trim() || guide.subject || 'General';
      const resolvedNotes =
        (mode === 'notes' ? notes.trim() : guide.extractedNotes?.trim()) ||
        guide.keyConcepts.map((c) => `${c.term}: ${c.definition}`).join('\n\n');

      setStatusLabel('Creating flashcards & quiz...');
      const [cards, questions] = await Promise.all([
        generateFlashcards({
          title: resolvedTitle,
          subject: resolvedSubject,
          notes: resolvedNotes || guide.summary,
          count: 5,
          existingFronts: [],
        }).catch(() => []),
        generateQuiz({
          title: resolvedTitle,
          subject: resolvedSubject,
          notes: resolvedNotes || guide.summary,
          difficulty: 'Standard',
          count: 4,
        }).catch(() => []),
      ]);

      const now = Date.now();
      const deck: StudyDeck = {
        id: `deck-${now}`,
        title: resolvedTitle,
        subject: resolvedSubject,
        notes: resolvedNotes,
        summary: guide.summary,
        keyConcepts: guide.keyConcepts.map((c, idx) => ({
          id: `c-${now}-${idx}`,
          term: c.term,
          definition: c.definition,
          example: c.example,
        })),
        keyFormulasOrFacts: guide.keyFormulasOrFacts,
        reviewQuestions: guide.reviewQuestions,
        flashcards: cards.map((c, idx) => ({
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
        quizQuestions: questions.map((q, idx) => ({
          id: `qz-${now}-${idx}`,
          ...q,
        })),
        chatHistory: [],
        updatedAt: now,
      };

      resetForm();
      onCreated(deck);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create study set.');
    } finally {
      setSubmitting(false);
      setStatusLabel('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-deck-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-xl bg-white border border-[#E5E7EB] rounded-2xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
          <h2 id="new-deck-title" className="font-display text-2xl font-semibold text-[#111827]">
            New study set
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg">
            {(
              [
                {id: 'notes', label: 'From Notes'},
                {id: 'topic', label: 'From Topic'},
                {id: 'photo', label: 'From Photo'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setError(null);
                }}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === tab.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="modal-title" className="block text-xs font-medium text-[#4B5563] mb-1">
                Title (optional)
              </label>
              <input
                id="modal-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Organic Chemistry Ch. 4"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="modal-subject" className="block text-xs font-medium text-[#4B5563] mb-1">
                Subject (optional)
              </label>
              <input
                id="modal-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Chemistry"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          {mode === 'notes' && (
            <div>
              <label htmlFor="modal-notes" className="block text-xs font-medium text-[#4B5563] mb-1">
                Paste lecture notes or textbook text
              </label>
              <textarea
                id="modal-notes"
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paste your notes here and StudyMate AI will generate a structured study guide, flashcards, and practice quiz..."
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111827] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          )}

          {mode === 'topic' && (
            <div>
              <label htmlFor="modal-topic" className="block text-xs font-medium text-[#4B5563] mb-1">
                What do you want to learn?
              </label>
              <input
                id="modal-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. French Revolution causes, Bayes theorem, Operating system deadlocks"
                className="w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3.5 py-2.5 text-sm text-[#111827] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          )}

          {mode === 'photo' && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-10 px-6 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8F9FB] hover:bg-[#EFF6FF] hover:border-[#93C5FD] transition-colors flex flex-col items-center gap-2 text-center"
              >
                <ImagePlus className="w-6 h-6 text-[#1D4ED8]" />
                <span className="text-sm font-medium text-[#111827]">
                  {imageFile ? imageFile.name : 'Choose a photo of handwritten notes or slides'}
                </span>
                <span className="text-xs text-[#6B7280]">
                  Supports JPG, PNG, and WebP
                </span>
              </button>
            </div>
          )}

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? statusLabel || 'Building...' : 'Create Study Set'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
