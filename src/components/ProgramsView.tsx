import {useState} from 'react';
import {ArrowRight, Check, Copy, Play, RotateCcw} from 'lucide-react';
import type {StudyDeck} from '../types';

export interface ProgramsViewProps {
  studentName: string;
  onSaveStudentName: (name: string) => void;
  language: string;
  onSaveLanguage: (lang: string) => void;
  decks: StudyDeck[];
  onOpenDeck: (deckId: string) => void;
  onOpenWorkspaceWithSubject: (subjectName: string) => void;
  onAskTutor: (question: string) => void;
}

const LANGUAGES = ['English', 'Hindi', 'Tamil', 'Telugu', 'Spanish', 'French'];

const PROGRAM_1_CODE = `print("Welcome to StudyMate AI!")
print("Your AI Study Assistant")
print("Learn in your own language.")`;

const PROGRAM_2_CODE = `name = input("Enter your name: ")

print("Hello", name)
print("Welcome to StudyMate AI!")`;

const PROGRAM_3_CODE = `print("Choose your subject")
print("1. Maths")
print("2. Physics")
print("3. Chemistry")
print("4. Computer Science")

choice = input("Enter your choice: ")

if choice == "1":
    print("You selected Maths")
elif choice == "2":
    print("You selected Physics")
elif choice == "3":
    print("You selected Chemistry")
elif choice == "4":
    print("You selected Computer Science")
else:
    print("Invalid choice")`;

const PROGRAM_4_CODE = `question = input("Ask a question: ")

if "python" in question.lower():
    print("Python is a programming language.")
elif "computer" in question.lower():
    print("A computer is an electronic device.")
else:
    print("Let me ask StudyMate AI for a full answer.")`;

const SUBJECT_CHOICES: Record<string, string> = {
  '1': 'Maths',
  '2': 'Physics',
  '3': 'Chemistry',
  '4': 'Computer Science',
};

const WELCOME_TRANSLATIONS: Record<string, [string, string, string]> = {
  English: [
    'Welcome to StudyMate AI!',
    'Your AI Study Assistant',
    'Learn in your own language.',
  ],
  Hindi: [
    'StudyMate AI में आपका स्वागत है!',
    'आपका AI अध्ययन सहायक',
    'अपनी भाषा में सीखें।',
  ],
  Tamil: [
    'StudyMate AI-க்கு வரவேற்கிறோம்!',
    'உங்கள் AI படிப்பு உதவியாளர்',
    'உங்கள் சொந்த மொழியில் கற்றுக்கொள்ளுங்கள்.',
  ],
  Telugu: [
    'StudyMate AIకి స్వాగతం!',
    'మీ AI అధ్యయన సహాయకుడు',
    'మీ స్వంత భాషలో నేర్చుకోండి.',
  ],
  Spanish: [
    '¡Bienvenido a StudyMate AI!',
    'Tu asistente de estudio con IA',
    'Aprende en tu propio idioma.',
  ],
  French: [
    'Bienvenue sur StudyMate AI !',
    'Votre assistant d’étude IA',
    'Apprenez dans votre propre langue.',
  ],
};

function CopyButton({code}: {code: string}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors whitespace-nowrap shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function PythonCodeBlock({title, code}: {title: string; code: string}) {
  return (
    <div className="rounded-xl bg-[#0F172A] border border-[#1E293B] overflow-hidden">
      <div className="px-5 py-3 border-b border-[#1E293B] flex items-center justify-between gap-4">
        <span className="font-mono text-xs font-medium tracking-wide text-[#FBBF24]">
          {title}
        </span>
        <CopyButton code={code} />
      </div>
      <pre className="p-5 font-mono text-[13px] leading-[1.7] text-[#E2E8F0] overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function ProgramsView({
  studentName,
  onSaveStudentName,
  language,
  onSaveLanguage,
  decks,
  onOpenDeck,
  onOpenWorkspaceWithSubject,
  onAskTutor,
}: ProgramsViewProps) {
  // Program 1 state
  const [p1Output, setP1Output] = useState<string[]>([
    'Welcome to StudyMate AI!',
    'Your AI Study Assistant',
    'Learn in your own language.',
  ]);

  // Program 2 state
  const [nameInput, setNameInput] = useState(studentName);
  const [p2Output, setP2Output] = useState<string[]>(
    studentName ? [`Hello ${studentName}`, 'Welcome to StudyMate AI!'] : []
  );

  // Program 3 state
  const [choiceInput, setChoiceInput] = useState('1');
  const [p3Output, setP3Output] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  // Program 4 state
  const [questionInput, setQuestionInput] = useState('What is Python?');
  const [p4Output, setP4Output] = useState<string[]>([]);
  const [p4Matched, setP4Matched] = useState<'python' | 'computer' | 'other' | null>(null);

  const runProgram1 = () => {
    const lines = WELCOME_TRANSLATIONS[language] || WELCOME_TRANSLATIONS.English;
    setP1Output([...lines]);
  };

  const runProgram2 = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setP2Output(['Hello', 'Welcome to StudyMate AI!']);
      return;
    }
    onSaveStudentName(cleaned);
    setP2Output([`Hello ${cleaned}`, 'Welcome to StudyMate AI!']);
  };

  const runProgram3 = (e: React.FormEvent) => {
    e.preventDefault();
    const choice = choiceInput.trim();
    const base = [
      'Choose your subject',
      '1. Maths',
      '2. Physics',
      '3. Chemistry',
      '4. Computer Science',
      `Enter your choice: ${choice}`,
    ];
    const subject = SUBJECT_CHOICES[choice];
    if (subject) {
      setP3Output([...base, `You selected ${subject}`]);
      setSelectedSubject(subject);
    } else {
      setP3Output([...base, 'Invalid choice']);
      setSelectedSubject(null);
    }
  };

  const runProgram4 = (e: React.FormEvent) => {
    e.preventDefault();
    const q = questionInput.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (lower.includes('python')) {
      setP4Output([`Ask a question: ${q}`, 'Python is a programming language.']);
      setP4Matched('python');
    } else if (lower.includes('computer')) {
      setP4Output([`Ask a question: ${q}`, 'A computer is an electronic device.']);
      setP4Matched('computer');
    } else {
      setP4Output([
        `Ask a question: ${q}`,
        'Let me ask StudyMate AI for a full answer.',
      ]);
      setP4Matched('other');
    }
  };

  const handleOpenSelectedSubject = () => {
    if (!selectedSubject) return;
    const normalized = selectedSubject.toLowerCase();
    const match = decks.find(
      (d) =>
        d.subject.toLowerCase().includes(normalized) ||
        (normalized === 'maths' && d.subject.toLowerCase().includes('math')) ||
        d.title.toLowerCase().includes(normalized)
    );
    if (match) {
      onOpenDeck(match.id);
    } else {
      onOpenWorkspaceWithSubject(selectedSubject);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-8 md:py-12 space-y-12">
      {/* Editorial Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E7EB]">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-sm font-medium text-[#1D4ED8]">
            StudyMate AI · Beginner Python Programs
          </p>
          <h1
            className="font-display text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#111827]"
            style={{textWrap: 'balance'}}
          >
            {studentName
              ? `Hello ${studentName}, run your starter programs`
              : 'Interactive beginner Python programs'}
          </h1>
          <p className="text-[15px] leading-[1.65] text-[#4B5563]">
            Read, copy, and run all four StudyMate AI starter Python programs right in your browser,
            or jump straight into the full AI tutor, study guides, flashcards, and quizzes.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label htmlFor="lang-select" className="text-xs font-medium text-[#6B7280] whitespace-nowrap">
            Language
          </label>
          <select
            id="lang-select"
            value={language}
            onChange={(e) => {
              onSaveLanguage(e.target.value);
              const lines = WELCOME_TRANSLATIONS[e.target.value] || WELCOME_TRANSLATIONS.English;
              setP1Output([...lines]);
            }}
            className="text-sm font-medium text-[#111827] bg-white border border-[#E5E7EB] rounded-lg px-3 py-2 focus:border-[#1D4ED8] focus:outline-none"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Program 1 — Welcome */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PythonCodeBlock title="PROGRAM 1 — WELCOME" code={PROGRAM_1_CODE} />
        </div>
        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#111827]">
                Welcome message
              </h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Displays a greeting in {language}
              </p>
            </div>
            <button
              type="button"
              onClick={runProgram1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 font-mono text-xs leading-relaxed text-[#0F172A] min-h-[96px]">
            {p1Output.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6B7280]">Uses print() statements</span>
            <button
              type="button"
              onClick={() => onAskTutor(`Explain how Python print() works in Program 1:\n\n${PROGRAM_1_CODE}`)}
              className="font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              Explain code
            </button>
          </div>
        </div>
      </section>

      {/* Program 2 — Student Name */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PythonCodeBlock title="PROGRAM 2 — STUDENT NAME" code={PROGRAM_2_CODE} />
        </div>
        <form
          onSubmit={runProgram2}
          className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111827]">
              Student name greeting
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Reads input() and saves your greeting locally
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Enter your name..."
              aria-label="Enter your name"
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#E5E7EB] text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 font-mono text-xs leading-relaxed text-[#0F172A] min-h-[82px]">
            {p2Output.length === 0 ? (
              <span className="text-[#94A3B8]">Enter a name and click Run to see output.</span>
            ) : (
              p2Output.map((line, i) => <div key={i}>{line}</div>)
            )}
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6B7280]">Uses variables & input()</span>
            <button
              type="button"
              onClick={() => onAskTutor(`Explain variables and input() in Program 2:\n\n${PROGRAM_2_CODE}`)}
              className="font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              Explain code
            </button>
          </div>
        </form>
      </section>

      {/* Program 3 — Choose a Subject */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PythonCodeBlock title="PROGRAM 3 — CHOOSE A SUBJECT" code={PROGRAM_3_CODE} />
        </div>
        <form
          onSubmit={runProgram3}
          className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111827]">
              Choose a subject
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Enter 1, 2, 3, or 4 (or try another value to hit else)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#EFF1F5] p-1 rounded-lg">
            {[
              {id: '1', label: '1. Maths'},
              {id: '2', label: '2. Physics'},
              {id: '3', label: '3. Chemistry'},
              {id: '4', label: '4. CS'},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setChoiceInput(item.id)}
                className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  choiceInput === item.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={choiceInput}
              onChange={(e) => setChoiceInput(e.target.value)}
              placeholder="Enter choice (1-4)..."
              aria-label="Enter subject choice"
              className="flex-1 px-3 py-2 text-sm font-mono rounded-lg border border-[#E5E7EB] text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 font-mono text-xs leading-relaxed text-[#0F172A] min-h-[126px]">
            {p3Output.length === 0 ? (
              <span className="text-[#94A3B8]">Pick 1–4 or type any value and click Run.</span>
            ) : (
              p3Output.map((line, i) => (
                <div
                  key={i}
                  className={
                    line === 'Invalid choice'
                      ? 'text-[#B91C1C] font-medium'
                      : line.startsWith('You selected')
                      ? 'text-[#047857] font-medium'
                      : ''
                  }
                >
                  {line}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            {selectedSubject ? (
              <button
                type="button"
                onClick={handleOpenSelectedSubject}
                className="inline-flex items-center gap-1 font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
              >
                Study {selectedSubject}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="text-[#6B7280]">Uses if / elif / else</span>
            )}
            <button
              type="button"
              onClick={() => onAskTutor(`Explain if / elif / else branching in Program 3:\n\n${PROGRAM_3_CODE}`)}
              className="font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              Explain code
            </button>
          </div>
        </form>
      </section>

      {/* Program 4 — Simple Question Answer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <PythonCodeBlock title="PROGRAM 4 — SIMPLE QUESTION ANSWER" code={PROGRAM_4_CODE} />
        </div>
        <form
          onSubmit={runProgram4}
          className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-4"
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[#111827]">
              Simple question answer
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Try asking about &ldquo;python&rdquo;, &ldquo;computer&rdquo;, or any other topic
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="Ask a question..."
              aria-label="Ask a question"
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#E5E7EB] text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Run
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {['What is Python?', 'Explain computer', 'What is gravity?'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuestionInput(sample)}
                className="px-2.5 py-1 rounded-md bg-[#F1F5F9] text-[#374151] hover:bg-[#E2E8F0] transition-colors whitespace-nowrap"
              >
                {sample}
              </button>
            ))}
          </div>

          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-4 font-mono text-xs leading-relaxed text-[#0F172A] min-h-[82px]">
            {p4Output.length === 0 ? (
              <span className="text-[#94A3B8]">Type a question and click Run.</span>
            ) : (
              p4Output.map((line, i) => <div key={i}>{line}</div>)
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setP4Output([]);
                setP4Matched(null);
              }}
              className="inline-flex items-center gap-1 text-[#6B7280] hover:text-[#111827]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={() =>
                onAskTutor(
                  p4Matched === 'other' && questionInput.trim()
                    ? `${questionInput.trim()} (Respond in ${language})`
                    : `Explain keyword matching with .lower() in Program 4:\n\n${PROGRAM_4_CODE}`
                )
              }
              className="inline-flex items-center gap-1 font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              {p4Matched === 'other' ? 'Ask AI Tutor' : 'Explain code'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
