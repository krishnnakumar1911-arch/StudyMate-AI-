import {useEffect, useRef, useState} from 'react';
import {Send, Square, Trash2} from 'lucide-react';
import {MarkdownContent} from './MarkdownContent';
import type {ChatMessage, TutorMode} from '../types';

const MODE_LABELS: Record<TutorMode, string> = {
  explain: 'Explain',
  socratic: 'Socratic',
  exam: 'Exam Rigor',
};

interface TutorPanelProps {
  deckTitle: string;
  messages: ChatMessage[];
  mode: TutorMode;
  streaming: boolean;
  error: string | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onModeChange: (mode: TutorMode) => void;
  onSend: (text: string) => void;
  onStop: () => void;
  onClear: () => void;
}

export function TutorPanel({
  deckTitle,
  messages,
  mode,
  streaming,
  error,
  pendingPrompt,
  onConsumePendingPrompt,
  onModeChange,
  onSend,
  onStop,
  onClear,
}: TutorPanelProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingPrompt) {
      onConsumePendingPrompt();
      onSend(pendingPrompt);
    }
  }, [pendingPrompt, onConsumePendingPrompt, onSend]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, streaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    setInput('');
    onSend(trimmed);
  };

  const quickPrompts = [
    `Give me a clear analogy for the core idea in ${deckTitle}`,
    'Quiz me with one tricky exam question',
    'What are the most common misconceptions on this topic?',
  ];

  return (
    <aside className="flex flex-col bg-white border border-[#E5E7EB] rounded-xl h-[calc(100vh-148px)] min-h-[540px] max-h-[820px] sticky top-20">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E5E7EB] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111827] leading-tight">
              AI Tutor
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5 truncate max-w-[260px]">
              Grounded in {deckTitle}
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear tutor conversation"
              className="p-2 text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg">
          {(Object.keys(MODE_LABELS) as TutorMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onModeChange(m)}
              className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === m
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {MODE_LABELS[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {messages.length === 0 ? (
          <div className="space-y-4 py-4">
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Ask a question about your notes, switch to <strong className="text-[#111827]">Socratic</strong> mode for guided hints, or test your reasoning before an exam.
            </p>
            <div className="space-y-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSend(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg bg-[#F8F9FB] hover:bg-[#EFF6FF] hover:text-[#1E3A8A] text-xs leading-relaxed text-[#374151] border border-[#E5E7EB] transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
            >
              {msg.role === 'user' ? (
                <div className="max-w-[88%] rounded-xl bg-[#1D4ED8] text-white px-4 py-2.5 text-sm leading-relaxed">
                  {msg.content}
                </div>
              ) : (
                <div className="max-w-full space-y-1">
                  <p className="text-[11px] font-medium text-[#6B7280]">
                    Tutor · {MODE_LABELS[msg.mode || mode]}
                  </p>
                  {msg.content ? (
                    <MarkdownContent content={msg.content} />
                  ) : (
                    <p className="text-sm text-[#6B7280]">Thinking...</p>
                  )}
                </div>
              )}
            </div>
          ))
        )}

        {error && (
          <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] leading-relaxed">
            {error}
          </div>
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-[#E5E7EB]">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            rows={2}
            placeholder="Ask a question or paste a problem..."
            aria-label="Ask the AI tutor"
            className="flex-1 resize-none rounded-lg border border-[#E5E7EB] bg-[#F8F9FB] px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
          />
          {streaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop response"
              className="p-2.5 rounded-lg bg-[#111827] text-white hover:bg-[#374151] transition-colors shrink-0"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="p-2.5 rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>
    </aside>
  );
}
