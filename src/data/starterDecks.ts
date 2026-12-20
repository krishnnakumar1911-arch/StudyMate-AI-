import type {StudyDeck, StudyStats} from '../types';

const now = Date.now();
const dayMs = 24 * 60 * 60 * 1000;

export const HERO_IMAGE = '/src/assets/images/hero_study_desk_1797759941658.jpg';

export const STARTER_DECKS: StudyDeck[] = [
  {
    id: 'deck-python-basics',
    title: 'Beginner Python Programs',
    subject: 'Computer Science',
    updatedAt: now - 15 * 60 * 1000,
    summary:
      'Four foundational StudyMate AI Python programs introducing console output with print(), user input with input(), multi-branch decisions using if / elif / else, and case-insensitive keyword matching with .lower().',
    notes: `PROGRAM 1 — WELCOME
print("Welcome to StudyMate AI!")
print("Your AI Study Assistant")
print("Learn in your own language.")

PROGRAM 2 — STUDENT NAME
name = input("Enter your name: ")

print("Hello", name)
print("Welcome to StudyMate AI!")

PROGRAM 3 — CHOOSE A SUBJECT
print("Choose your subject")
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
    print("Invalid choice")

PROGRAM 4 — SIMPLE QUESTION ANSWER
question = input("Ask a question: ")

if "python" in question.lower():
    print("Python is a programming language.")
elif "computer" in question.lower():
    print("A computer is an electronic device.")`,
    keyConcepts: [
      {
        id: 'py-c1',
        term: 'print() Output',
        definition: 'Displays text strings or variable values to the console, separating comma-separated arguments with a space.',
        example: 'print("Hello", name) outputs Hello followed by the student name.',
      },
      {
        id: 'py-c2',
        term: 'input() Function',
        definition: 'Pauses execution to read a line of text typed by the user and always returns it as a string (str).',
        example: 'choice = input("Enter your choice: ") stores "1", not integer 1.',
      },
      {
        id: 'py-c3',
        term: 'if / elif / else Branching',
        definition: 'Evaluates boolean conditions top to bottom and executes only the first matching indented block.',
        example: 'If choice is not "1"–"4", the fallback else block prints "Invalid choice".',
      },
      {
        id: 'py-c4',
        term: 'Case-Insensitive Matching (.lower())',
        definition: 'Converts text to lowercase before checking membership with the in operator so capitalization never breaks matches.',
        example: '"python" in "What is PYTHON?".lower() evaluates to True.',
      },
    ],
    keyFormulasOrFacts: [
      'input(...) always returns a str (so compare choice == "1", not 1)',
      'in checks whether a substring exists inside another string',
      'str.lower() normalizes uppercase letters to lowercase before matching',
      'Python uses indentation (4 spaces) to define if / elif / else blocks',
    ],
    reviewQuestions: [
      'Why does Program 3 compare choice == "1" with quotes around 1 instead of choice == 1?',
      'What happens in Program 4 if we remove .lower() and the user types "Tell me about Python"?',
      'How would you extend Program 4 to answer questions about "maths" or "ai"?',
    ],
    flashcards: [
      {
        id: 'py-f1',
        front: 'What data type does Python’s input() function always return?',
        back: 'A string (str), even when the user types digits like 1 or 4.',
        hint: 'Look at why Program 3 writes if choice == "1".',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'py-f2',
        front: 'Why does Program 4 call question.lower() before checking "python" in question?',
        back: 'To perform a case-insensitive check so "Python", "PYTHON", and "python" all match.',
        hint: 'In Python, string comparison is case-sensitive by default.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'py-f3',
        front: 'In Program 3, what prints if the user enters "5"?',
        back: 'Invalid choice — because none of the if / elif conditions match, so the else block runs.',
        hint: 'Trace through conditions "1" through "4".',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'py-f4',
        front: 'What does print("Hello", name) automatically put between "Hello" and name?',
        back: 'A single space character.',
        hint: 'Multiple arguments passed to print() use sep=" " by default.',
        intervalDays: 4,
        ease: 2.6,
        reps: 2,
        nextReviewAt: now + 3 * dayMs,
        mastered: true,
      },
    ],
    quizQuestions: [
      {
        id: 'py-q1',
        prompt: 'In Program 3, what happens if you change choice == "1" to choice == 1 without converting input()?',
        options: [
          'Typing 1 will still match "You selected Maths"',
          'Typing 1 will skip straight to "Invalid choice" because "1" != 1',
          'Python automatically converts the string to an integer',
          'The program will crash with a SyntaxError',
        ],
        correctIndex: 1,
        explanation:
          'input() always returns a string ("1"), and in Python the string "1" is not equal to the integer 1.',
      },
      {
        id: 'py-q2',
        prompt: 'If a user enters "What is a COMPUTER?" in Program 4, what is printed?',
        options: [
          'Nothing is printed',
          'Python is a programming language.',
          'A computer is an electronic device.',
          'Invalid choice',
        ],
        correctIndex: 2,
        explanation:
          'question.lower() converts the text to "what is a computer?", so "computer" in question.lower() is True.',
      },
      {
        id: 'py-q3',
        prompt: 'Which Python keyword is used to test additional conditions when the first if condition is False?',
        options: ['else if', 'elif', 'switch', 'when'],
        correctIndex: 1,
        explanation: 'Python uses elif (short for "else if") to chain mutually exclusive conditional checks.',
      },
    ],
    chatHistory: [],
  },
  {
    id: 'deck-cellular-respiration',
    title: 'Cellular Respiration & ATP',
    subject: 'Biology',
    coverImage: '/src/assets/images/cover_biology_1797759943159.jpg',
    updatedAt: now - 2 * 60 * 60 * 1000,
    summary:
      'Aerobic cellular respiration harvests chemical energy from glucose through four coupled stages: glycolysis, pyruvate oxidation, the citric acid cycle, and oxidative phosphorylation. Most ATP (~26–28 molecules per glucose) is produced by ATP synthase driven by the mitochondrial proton gradient.',
    notes: `Cellular respiration converts glucose (C6H12O6) and oxygen into carbon dioxide, water, and usable ATP.

Overall reaction:
C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + ~30–32 ATP

Stage 1: Glycolysis (Cytosol)
- Splits 1 glucose (6C) into 2 pyruvate (3C).
- Anaerobic: requires no O2.
- Investment phase uses 2 ATP; payoff phase yields 4 ATP (net 2 ATP) and 2 NADH.
- Key rate-limiting enzyme: phosphofructokinase-1 (PFK-1), inhibited by high ATP and citrate, activated by AMP and fructose-2,6-bisphosphate.

Stage 2: Pyruvate Oxidation (Mitochondrial Matrix)
- Each pyruvate (3C) is decarboxylated to Acetyl-CoA (2C).
- Releases 1 CO2 and generates 1 NADH per pyruvate (2 CO2 and 2 NADH per glucose).

Stage 3: Citric Acid / Krebs Cycle (Mitochondrial Matrix)
- Acetyl-CoA combines with oxaloacetate (4C) to form citrate (6C).
- Per turn (x2 per glucose): 3 NADH, 1 FADH2, 1 GTP/ATP, and 2 CO2.

Stage 4: Oxidative Phosphorylation (Inner Mitochondrial Membrane)
- Electron transport chain (Complexes I–IV) transfers electrons from NADH and FADH2 to O2 (final electron acceptor, forming H2O).
- Proton pumping creates an electrochemical gradient (proton-motive force) across the inner membrane.
- Chemiosmosis via ATP synthase yields ~26–28 ATP per glucose.
- Note: FADH2 enters at Complex II, bypassing Complex I, so it yields slightly fewer ATP (~1.5) than NADH (~2.5).`,
    keyConcepts: [
      {
        id: 'bio-c1',
        term: 'Substrate-Level Phosphorylation',
        definition: 'Direct transfer of a phosphate group from a high-energy metabolic intermediate to ADP to form ATP.',
        example: 'Occurs in glycolysis and the citric acid cycle (producing GTP/ATP).',
      },
      {
        id: 'bio-c2',
        term: 'Proton-Motive Force',
        definition: 'The combined chemical (pH) and electrical gradient of H+ ions across the inner mitochondrial membrane.',
        example: 'Powers the rotational catalysis of ATP synthase as protons flow back into the matrix.',
      },
      {
        id: 'bio-c3',
        term: 'PFK-1 Regulation',
        definition: 'Phosphofructokinase-1 is the principal committed step controlling glycolytic flux based on cellular energy charge.',
        example: 'High AMP signals low energy and strongly stimulates PFK-1 activity.',
      },
      {
        id: 'bio-c4',
        term: 'Final Electron Acceptor',
        definition: 'Molecular oxygen (O2) accepts low-energy electrons and protons at Complex IV to form water.',
        example: 'Without oxygen, the ETC stalls, NADH accumulates, and cells shift to fermentation.',
      },
    ],
    keyFormulasOrFacts: [
      'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ~30–32 ATP',
      'Glycolysis net yield per glucose: 2 Pyruvate, 2 ATP, 2 NADH (cytosol)',
      'Citric Acid Cycle yield per glucose (2 turns): 6 NADH, 2 FADH₂, 2 ATP/GTP, 4 CO₂',
      'NADH ≈ 2.5 ATP · FADH₂ ≈ 1.5 ATP during oxidative phosphorylation',
    ],
    reviewQuestions: [
      'Why does FADH₂ generate fewer ATP molecules than NADH during oxidative phosphorylation?',
      'How does inhibiting Complex IV with cyanide affect both the proton gradient and the citric acid cycle?',
      'Why is glycolysis able to continue during anaerobic exercise while the Krebs cycle halts?',
    ],
    flashcards: [
      {
        id: 'bio-f1',
        front: 'Where in the cell does glycolysis take place, and does it require oxygen?',
        back: 'In the cytosol. It is anaerobic and requires no oxygen.',
        hint: 'Think of the very first stage before pyruvate enters the mitochondrion.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'bio-f2',
        front: 'What is the net ATP and NADH yield of glycolysis per molecule of glucose?',
        back: '2 net ATP (4 produced, 2 invested) and 2 NADH, plus 2 pyruvate.',
        hint: 'Remember the energy investment phase consumes 2 ATP.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'bio-f3',
        front: 'Which enzyme is the primary allosteric pacemaker of glycolysis?',
        back: 'Phosphofructokinase-1 (PFK-1), inhibited by high ATP/citrate and activated by AMP.',
        hint: 'It catalyzes the phosphorylation of fructose-6-phosphate.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'bio-f4',
        front: 'Why does FADH₂ yield fewer ATP than NADH?',
        back: 'FADH₂ donates electrons to Complex II, which does not pump protons across the inner membrane.',
        hint: 'Compare which ETC complex each carrier feeds into.',
        intervalDays: 4,
        ease: 2.6,
        reps: 2,
        nextReviewAt: now + 3 * dayMs,
        mastered: true,
      },
      {
        id: 'bio-f5',
        front: 'What molecule serves as the final electron acceptor of the electron transport chain?',
        back: 'Molecular oxygen (O₂), which combines with electrons and H⁺ ions to form water (H₂O).',
        hint: 'Without this molecule, Complex IV backs up and stops pumping protons.',
        intervalDays: 6,
        ease: 2.7,
        reps: 3,
        nextReviewAt: now + 5 * dayMs,
        mastered: true,
      },
    ],
    quizQuestions: [
      {
        id: 'bio-q1',
        prompt: 'Which stage of aerobic cellular respiration directly produces the largest amount of ATP?',
        options: [
          'Glycolysis in the cytosol',
          'Pyruvate oxidation in the matrix',
          'The citric acid cycle',
          'Oxidative phosphorylation via ATP synthase',
        ],
        correctIndex: 3,
        explanation:
          'Oxidative phosphorylation generates ~26–28 of the ~30–32 total ATP per glucose by harnessing the proton-motive force across the inner mitochondrial membrane.',
      },
      {
        id: 'bio-q2',
        prompt: 'If a cell has abundant ATP and citrate, how will the activity of phosphofructokinase-1 (PFK-1) respond?',
        options: [
          'PFK-1 will be allosterically inhibited, slowing glycolysis',
          'PFK-1 will be activated to burn more glucose',
          'PFK-1 will move into the mitochondrial matrix',
          'PFK-1 activity will remain unchanged',
        ],
        correctIndex: 0,
        explanation:
          'High ATP and citrate indicate sufficient energy and biosynthetic intermediates, so both act as negative allosteric regulators of PFK-1.',
      },
      {
        id: 'bio-q3',
        prompt: 'Per molecule of glucose, how many CO₂ molecules are released before the electron transport chain begins?',
        options: ['2 CO₂', '4 CO₂', '6 CO₂', '12 CO₂'],
        correctIndex: 2,
        explanation:
          'Pyruvate oxidation releases 2 CO₂ (1 per pyruvate) and two turns of the citric acid cycle release 4 CO₂ (2 per turn), totaling 6 CO₂ per glucose.',
      },
      {
        id: 'bio-q4',
        prompt: 'What happens to NAD⁺ regeneration when oxygen becomes unavailable in skeletal muscle?',
        options: [
          'NADH is converted back to NAD⁺ via fermentation to keep glycolysis running',
          'The Krebs cycle doubles speed to compensate',
          'Complex II replaces oxygen as the final acceptor',
          'ATP synthase begins pumping glucose into the matrix',
        ],
        correctIndex: 0,
        explanation:
          'Without oxygen to accept electrons from the ETC, muscle cells reduce pyruvate to lactate to regenerate NAD⁺ so glycolysis can continue producing 2 net ATP per glucose.',
      },
    ],
    chatHistory: [],
  },
  {
    id: 'deck-macro-policy',
    title: 'Macroeconomic Policy & Inflation',
    subject: 'Economics',
    coverImage: '/src/assets/images/cover_economics_1797759943358.jpg',
    updatedAt: now - 14 * 60 * 60 * 1000,
    summary:
      'Central banks use monetary policy to stabilize inflation and employment, while governments deploy fiscal policy through spending and taxation. Understanding the trade-offs captured by the Phillips Curve, the Fisher equation, and the multiplier effect clarifies how economies respond to shocks.',
    notes: `Core Policy Tools & Inflation Dynamics

Monetary Policy (Central Bank)
- Primary tools: policy interest rate (federal funds / overnight rate), open market operations, and reserve requirements / quantitative tightening.
- Contractionary policy raises real interest rates -> higher borrowing costs -> lower investment (I) and consumption (C) -> Aggregate Demand (AD) shifts left -> reduces inflation pressure.
- Expansionary policy lowers rates -> stimulates AD during recessions.

Fiscal Policy (Government)
- Tools: government spending (G) and taxation (T).
- Spending multiplier: 1 / (1 - MPC). Tax multiplier: -MPC / (1 - MPC).
- Note: A $1 increase in G typically shifts AD more than a $1 tax cut because part of a tax cut is saved (MPS = 1 - MPC).
- Crowding out: deficit-financed fiscal expansion raises real interest rates, partially offsetting private investment.

Inflation Relationships
- Fisher Equation: Nominal Interest Rate (i) ≈ Real Interest Rate (r) + Expected Inflation (πe).
- Short-Run Phillips Curve: inverse trade-off between unemployment and inflation, assuming fixed inflation expectations.
- Supply shocks (stagflation) shift Short-Run Aggregate Supply (SRAS) left, raising inflation and unemployment simultaneously.
- Long-Run Phillips Curve is vertical at the natural rate of unemployment (NAIRU).`,
    keyConcepts: [
      {
        id: 'econ-c1',
        term: 'Fisher Equation',
        definition: 'Connects nominal rates, real rates, and expected inflation: i ≈ r + πᵉ.',
        example: 'If nominal yields are 5% and expected inflation is 3%, the ex-ante real borrowing cost is ~2%.',
      },
      {
        id: 'econ-c2',
        term: 'Crowding Out',
        definition: 'Increased government borrowing drives up real interest rates, which can reduce private-sector investment.',
        example: 'More pronounced when the economy is already operating near full capacity.',
      },
      {
        id: 'econ-c3',
        term: 'Stagflation',
        definition: 'A simultaneous rise in inflation and unemployment triggered by a negative supply shock.',
        example: 'Shifts SRAS left and presents a policy dilemma between fighting inflation and supporting output.',
      },
      {
        id: 'econ-c4',
        term: 'Spending vs. Tax Multiplier',
        definition: 'Direct government purchases enter AD immediately; tax cuts are split between spending (MPC) and saving (MPS).',
        example: 'If MPC = 0.8, the spending multiplier is 5 and the tax multiplier is -4.',
      },
    ],
    keyFormulasOrFacts: [
      'Fisher Equation: i ≈ r + πᵉ (exact: 1 + i = (1 + r)(1 + πᵉ))',
      'Spending Multiplier = 1 / (1 − MPC)',
      'Tax Multiplier = −MPC / (1 − MPC)',
      'Quantity Theory of Money: M · V = P · Y',
    ],
    reviewQuestions: [
      'Why does a $100 billion increase in government spending have a larger initial demand impact than a $100 billion tax cut?',
      'How do anchored inflation expectations make it less costly for a central bank to disinflate?',
      'What happens to the real interest rate if nominal rates stay fixed while expected inflation rises?',
    ],
    flashcards: [
      {
        id: 'econ-f1',
        front: 'State the approximate Fisher equation linking nominal rates, real rates, and expected inflation.',
        back: 'i ≈ r + πᵉ (Nominal interest rate equals real interest rate plus expected inflation).',
        hint: 'Think about what lenders must be compensated for in addition to real return.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'econ-f2',
        front: 'If the marginal propensity to consume (MPC) is 0.75, what is the simple spending multiplier?',
        back: '4. Because 1 / (1 − 0.75) = 1 / 0.25 = 4.',
        hint: 'Use 1 / (1 − MPC).',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'econ-f3',
        front: 'Why is the Long-Run Phillips Curve vertical?',
        back: 'In the long run, inflation expectations adjust fully, so monetary policy cannot permanently push unemployment below its natural rate.',
        hint: 'Consider how wages and expectations adapt over time.',
        intervalDays: 3,
        ease: 2.5,
        reps: 2,
        nextReviewAt: now + 2 * dayMs,
        mastered: true,
      },
    ],
    quizQuestions: [
      {
        id: 'econ-q1',
        prompt: 'If MPC = 0.8, what are the simple spending and tax multipliers?',
        options: ['Spending: 5 · Tax: −4', 'Spending: 4 · Tax: −5', 'Spending: 1.25 · Tax: −0.8', 'Spending: 8 · Tax: −2'],
        correctIndex: 0,
        explanation: 'Spending multiplier = 1/(1−0.8) = 5. Tax multiplier = −0.8/(1−0.8) = −4.',
      },
      {
        id: 'econ-q2',
        prompt: 'A sudden sharp spike in global oil prices most directly causes which shift?',
        options: [
          'Aggregate Demand shifts right',
          'Short-Run Aggregate Supply shifts left',
          'Long-Run Aggregate Supply shifts right',
          'The natural rate of unemployment falls',
        ],
        correctIndex: 1,
        explanation:
          'Higher input costs raise production prices across the economy, shifting SRAS left and creating stagflationary pressure (higher prices, lower output).',
      },
      {
        id: 'econ-q3',
        prompt: 'According to the Fisher equation, if a nominal bond yields 6% and expected inflation is 2.5%, the real rate is:',
        options: ['8.5%', '3.5%', '2.4%', '6.0%'],
        correctIndex: 1,
        explanation: 'r ≈ i − πᵉ = 6% − 2.5% = 3.5%.',
      },
    ],
    chatHistory: [],
  },
  {
    id: 'deck-linear-eigenvalues',
    title: 'Linear Algebra: Eigenvalues',
    subject: 'Mathematics',
    coverImage: '/src/assets/images/cover_mathematics_1797759943332.jpg',
    updatedAt: now - 3 * dayMs,
    summary:
      'Eigenvectors are nonzero directions whose span remains invariant under a linear transformation A, scaled by their corresponding eigenvalue λ. Finding eigenvalues via det(A − λI) = 0 unlocks diagonalization, fast matrix powers, and principal component analysis.',
    notes: `Eigenvalues, Eigenvectors & Diagonalization

Definition
- For an n × n matrix A, a nonzero vector v is an eigenvector with eigenvalue λ if:
  A v = λ v
- Rearranging: (A − λI) v = 0.
- For a nonzero solution v to exist, (A − λI) must be singular: det(A − λI) = 0 (characteristic equation).

Trace & Determinant Identities
- Sum of eigenvalues = trace(A) = sum of diagonal entries.
- Product of eigenvalues = det(A).
- A matrix is singular (non-invertible) if and only if λ = 0 is an eigenvalue.

Diagonalization
- If A has n linearly independent eigenvectors, write A = P D P⁻¹, where columns of P are eigenvectors and D is diagonal with corresponding eigenvalues.
- Matrix powers become fast: Aᵏ = P Dᵏ P⁻¹.
- Distinct eigenvalues guarantee linearly independent eigenvectors.
- Symmetric real matrices (A = Aᵀ) always have real eigenvalues and admit orthogonal diagonalization (A = Q Λ Qᵀ).`,
    keyConcepts: [
      {
        id: 'math-c1',
        term: 'Characteristic Polynomial',
        definition: 'p(λ) = det(A − λI), whose roots are the eigenvalues of square matrix A.',
        example: 'For a 2×2 matrix, p(λ) = λ² − tr(A)λ + det(A).',
      },
      {
        id: 'math-c2',
        term: 'Eigenspace',
        definition: 'The null space Null(A − λI), containing the zero vector and all eigenvectors for eigenvalue λ.',
        example: 'Its dimension is the geometric multiplicity of λ.',
      },
      {
        id: 'math-c3',
        term: 'Spectral Theorem (Real)',
        definition: 'Every real symmetric matrix has real eigenvalues and an orthonormal basis of eigenvectors.',
        example: 'Underpins covariance matrix analysis and PCA.',
      },
    ],
    keyFormulasOrFacts: [
      'A v = λ v   with v ≠ 0',
      'det(A − λI) = 0',
      'Σ λᵢ = tr(A)   and   Π λᵢ = det(A)',
      'Aᵏ = P Dᵏ P⁻¹ (when A is diagonalizable)',
    ],
    reviewQuestions: [
      'Why must the zero vector be excluded from the definition of an eigenvector?',
      'Can a matrix have a repeated eigenvalue and still be diagonalizable?',
      'How do the eigenvalues of A⁻¹ relate to the eigenvalues of an invertible matrix A?',
    ],
    flashcards: [
      {
        id: 'math-f1',
        front: 'What is the geometric meaning of an eigenvector v of a matrix A?',
        back: 'A nonzero direction that stays on its own span after transformation A; it is only stretched, shrunk, or reversed by factor λ.',
        hint: 'Look at the equation A v = λ v.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
      {
        id: 'math-f2',
        front: 'How do the trace and determinant of A relate to its eigenvalues (with algebraic multiplicity)?',
        back: 'tr(A) equals the sum of the eigenvalues, and det(A) equals the product of the eigenvalues.',
        hint: 'Expand the characteristic polynomial λ² − tr(A)λ + det(A).',
        intervalDays: 5,
        ease: 2.6,
        reps: 2,
        nextReviewAt: now + 4 * dayMs,
        mastered: true,
      },
      {
        id: 'math-f3',
        front: 'If A is invertible and has eigenvalue λ, what is the corresponding eigenvalue of A⁻¹?',
        back: '1 / λ, with the exact same eigenvector v.',
        hint: 'Multiply A v = λ v on the left by A⁻¹.',
        intervalDays: 0,
        ease: 2.5,
        reps: 0,
        nextReviewAt: now - 1000,
        mastered: false,
      },
    ],
    quizQuestions: [
      {
        id: 'math-q1',
        prompt: 'A 2×2 matrix has trace 7 and determinant 10. What are its eigenvalues?',
        options: ['λ = 2 and λ = 5', 'λ = 3 and λ = 4', 'λ = 1 and λ = 10', 'λ = −2 and λ = −5'],
        correctIndex: 0,
        explanation: 'The eigenvalues satisfy λ₁ + λ₂ = 7 and λ₁·λ₂ = 10, which gives λ = 2 and λ = 5.',
      },
      {
        id: 'math-q2',
        prompt: 'When is an n×n matrix A guaranteed to have an eigenvalue equal to 0?',
        options: [
          'Whenever A is symmetric',
          'Whenever A is singular (det(A) = 0)',
          'Whenever tr(A) = 0',
          'Whenever all entries are positive',
        ],
        correctIndex: 1,
        explanation: 'Since det(A) is the product of the eigenvalues, det(A) = 0 if and only if at least one eigenvalue is 0.',
      },
      {
        id: 'math-q3',
        prompt: 'If A is a real symmetric matrix (A = Aᵀ), what is always true about its eigenvalues?',
        options: [
          'All eigenvalues are positive',
          'All eigenvalues are distinct',
          'All eigenvalues are real',
          'All eigenvalues equal ±1',
        ],
        correctIndex: 2,
        explanation: 'By the real Spectral Theorem, symmetric matrices always have real eigenvalues and orthogonal eigenvectors for distinct eigenvalues.',
      },
    ],
    chatHistory: [],
  },
];

export const INITIAL_STATS: StudyStats = {
  totalStudyMinutes: 45,
  sessions: [
    {
      id: 'sess-1',
      deckId: 'deck-cellular-respiration',
      deckTitle: 'Cellular Respiration & ATP',
      minutes: 25,
      completedAt: now - 6 * 60 * 60 * 1000,
    },
    {
      id: 'sess-2',
      deckId: 'deck-macro-policy',
      deckTitle: 'Macroeconomic Policy & Inflation',
      minutes: 20,
      completedAt: now - dayMs,
    },
  ],
};
