import {useEffect, useState} from 'react';
import {Pause, Play, RotateCcw} from 'lucide-react';
import type {StudySessionLog} from '../types';

type TimerPreset = 'focus' | 'short' | 'long';

const PRESETS: Record<TimerPreset, {label: string; minutes: number}> = {
  focus: {label: 'Focus', minutes: 25},
  short: {label: 'Short Break', minutes: 5},
  long: {label: 'Long Break', minutes: 15},
};

interface FocusTimerProps {
  deckId: string;
  deckTitle: string;
  sessions: StudySessionLog[];
  onLogSession: (minutes: number) => void;
}

export function FocusTimer({deckId, deckTitle, sessions, onLogSession}: FocusTimerProps) {
  const [preset, setPreset] = useState<TimerPreset>('focus');
  const [secondsLeft, setSecondsLeft] = useState(PRESETS.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const totalSeconds = PRESETS[preset].minutes * 60;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (preset === 'focus') {
            onLogSession(PRESETS.focus.minutes);
            setStatusNote(`Logged ${PRESETS.focus.minutes} minutes for ${deckTitle}.`);
          } else {
            setStatusNote('Break complete. Ready for another focus block.');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, preset, deckTitle, onLogSession]);

  const handleSelectPreset = (next: TimerPreset) => {
    setRunning(false);
    setPreset(next);
    setSecondsLeft(PRESETS[next].minutes * 60);
    setStatusNote(null);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(totalSeconds);
    setStatusNote(null);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const deckSessions = sessions.filter((s) => s.deckId === deckId).slice(0, 5);

  return (
    <div className="py-6 space-y-8">
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1 bg-[#EFF1F5] p-1 rounded-lg mb-8">
          {(Object.keys(PRESETS) as TimerPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                preset === key
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {PRESETS[key].label} ({PRESETS[key].minutes}m)
            </button>
          ))}
        </div>

        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 216 216" aria-hidden="true">
            <circle
              cx="108"
              cy="108"
              r={radius}
              fill="none"
              stroke="#E5E7EB"
              strokeWidth="6"
            />
            <circle
              cx="108"
              cy="108"
              r={radius}
              fill="none"
              stroke={preset === 'focus' ? '#1D4ED8' : '#047857'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{transition: 'stroke-dashoffset 0.6s linear'}}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-medium text-[#111827] tabular-nums tracking-tight">
              {formatted}
            </span>
            <span className="text-xs text-[#6B7280] mt-1.5">{PRESETS[preset].label}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-8">
          <button
            type="button"
            onClick={() => {
              setStatusNote(null);
              if (secondsLeft === 0) setSecondsLeft(totalSeconds);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        {statusNote && (
          <p className="text-sm text-[#047857] font-medium mt-4">{statusNote}</p>
        )}
      </div>

      <div className="border-t border-[#E5E7EB] pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-[#111827]">Recent sessions for this set</h3>
          <button
            type="button"
            onClick={() => {
              onLogSession(15);
              setStatusNote(`Added 15 minutes manually to ${deckTitle}.`);
            }}
            className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0"
          >
            Log 15 min
          </button>
        </div>

        {deckSessions.length === 0 ? (
          <p className="text-sm text-[#6B7280]">No completed sessions yet for this study set.</p>
        ) : (
          <ul className="divide-y divide-[#F1F5F9]">
            {deckSessions.map((sess) => (
              <li
                key={sess.id}
                className="py-2.5 flex items-center justify-between text-sm text-[#374151]"
              >
                <span>{new Date(sess.completedAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'})}</span>
                <span className="font-mono text-xs tabular-nums text-[#111827]">
                  {sess.minutes} min
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
