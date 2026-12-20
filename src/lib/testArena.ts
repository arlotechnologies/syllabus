export type ArenaDomain = 'software' | 'ai-data' | 'electronics' | 'placement';
export type ArenaDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type ArenaQuestionType = 'mcq' | 'true-false' | 'numerical' | 'code-output';
export type ArenaFormat = 'quick' | 'daily' | 'topic' | 'skill' | 'role' | 'company-style' | 'full';
export type AttemptMode = 'practice' | 'exam';
export type MarkingPolicyId = 'standard' | 'negative';

export interface ArenaQuestion {
  id: string;
  version: number;
  type: ArenaQuestionType;
  domain: ArenaDomain;
  topic: string;
  difficulty: ArenaDifficulty;
  statement: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string; // option index string ('0','1'...) for mcq/true-false, normalized value for numerical/code-output
  tolerance?: number; // for numerical
  marks: number;
  negativeMarks: number;
  estimatedSeconds: number;
  explanation: string;
  commonMistake: string;
  lessonHref: string;
  sourceLabel: string;
  lastReviewed: string;
}

export interface ArenaTest {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  domain: ArenaDomain;
  domainLabel: string;
  format: ArenaFormat;
  formatLabel: string;
  difficulty: ArenaDifficulty;
  durationMinutes: number;
  markingPolicy: MarkingPolicyId;
  topics: string[];
  questionIds: string[];
  roleTag?: string;
  companyTag?: string;
  featured?: boolean;
  isNew?: boolean;
  disclaimer?: string;
}

export interface ArenaSeries {
  id: string;
  title: string;
  domain: ArenaDomain;
  description: string;
  testIds: string[];
  estimatedHours: number;
  level: ArenaDifficulty;
}

export interface ArenaAttempt {
  id: string;
  testId: string;
  testTitle: string;
  domain: ArenaDomain;
  format: ArenaFormat;
  mode: AttemptMode;
  markingPolicy: MarkingPolicyId;
  questionIds: string[];
  responses: Record<string, string>;
  markedForReview: string[];
  startedAt: string;
  deadlineAt: string;
  submittedAt?: string;
  status: 'in_progress' | 'completed';
  // populated upon completion
  awardedMarks?: number;
  maxMarks?: number;
  correctCount?: number;
  incorrectCount?: number;
  unansweredCount?: number;
  accuracyPct?: number;
  completionPct?: number;
  timeTakenSec?: number;
  topicStats?: { topic: string; correct: number; total: number; pct: number }[];
  difficultyStats?: { difficulty: ArenaDifficulty; correct: number; total: number; pct: number }[];
}

export interface DailyChallengeState {
  completedDates: string[]; // YYYY-MM-DD in local/IST context
  streak: number;
  lastCompletedDate?: string;
}

export interface RevisionItem {
  questionId: string;
  reason: 'incorrect' | 'bookmarked' | 'both';
  note: string;
  updatedAt: string;
}

export const ARENA_DOMAINS: { id: 'all' | ArenaDomain; label: string }[] = [
  { id: 'all', label: 'All Domains' },
  { id: 'software', label: 'Software Development' },
  { id: 'ai-data', label: 'AI & Data Science' },
  { id: 'electronics', label: 'Electronics & Core' },
  { id: 'placement', label: 'Placement Aptitude' },
];

export const MARKING_POLICIES: Record<MarkingPolicyId, { label: string; description: string }> = {
  standard: { label: 'Standard (+1 / 0)', description: 'No negative marking for incorrect answers.' },
  negative: { label: 'Exam Negative (+4 / −1)', description: 'Rewards accuracy; deducts 25% of question marks when wrong.' },
};

export const ARENA_QUESTIONS: ArenaQuestion[] = [
  // SOFTWARE — Backend / APIs / SQL / DSA / Frontend / JS
  {
    id: 'aq-http-1',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'REST APIs',
    difficulty: 'Beginner',
    statement: 'Which HTTP method is defined as idempotent but NOT safe?',
    options: ['GET', 'POST', 'PUT', 'CONNECT'],
    correctAnswer: '2',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 45,
    explanation: 'PUT replaces or sets the target resource state so repeating the same request produces the same state (idempotent), yet it modifies server state (not safe).',
    commonMistake: 'GET is both safe and idempotent; POST is neither safe nor guaranteed idempotent.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-http-2',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'REST APIs',
    difficulty: 'Beginner',
    statement: 'A user sends a valid Bearer JWT, but lacks the admin role required for `/api/admin/users`. Which status code is most accurate?',
    options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '422 Unprocessable Entity'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: '403 Forbidden means the server understands who you are (authenticated), but refuses to authorize the requested action.',
    commonMistake: '401 is reserved for missing, expired, or invalid authentication credentials.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-sql-1',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'SQL',
    difficulty: 'Beginner',
    statement: 'Which SQL clause filters groups AFTER a GROUP BY aggregation has been computed?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 35,
    explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated group results such as COUNT(*) > 5.',
    commonMistake: 'Using aggregate functions inside WHERE causes a SQL syntax error in PostgreSQL.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-sql-2',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'SQL',
    difficulty: 'Intermediate',
    statement: 'Which PostgreSQL index structure is best suited for equality and range queries (`=`, `<`, `>`, `BETWEEN`) on scalar columns?',
    options: ['Hash index', 'GIN index', 'B-tree index', 'BRIN index'],
    correctAnswer: '2',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 45,
    explanation: 'B-tree keeps keys sorted in balanced pages, making it ideal for both exact matches and range scans.',
    commonMistake: 'Hash indexes only support equality (`=`), not range comparisons.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-sys-1',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'System Design',
    difficulty: 'Intermediate',
    statement: 'In a write-heavy service using Redis in front of PostgreSQL, what is the biggest correctness risk of caching?',
    options: ['Higher CPU usage for TLS', 'Stale reads if cache invalidation lags behind writes', 'Loss of primary keys', 'Reduced disk durability'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 50,
    explanation: 'Whenever the primary DB updates without invalidating or updating the cache, clients can read outdated values until TTL expiry.',
    commonMistake: 'Caching reduces DB read load, but requires clear invalidation and TTL strategies.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-dsa-1',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'DSA',
    difficulty: 'Beginner',
    statement: 'What is the worst-case time complexity of searching for a target element in a sorted array using binary search?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 30,
    explanation: 'Each comparison cuts the remaining search interval in half, yielding O(log n) steps.',
    commonMistake: 'Linear search is O(n); binary search requires the array to be sorted first.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-dsa-2',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'DSA',
    difficulty: 'Intermediate',
    statement: 'Which data structure is used internally to implement Breadth-First Search (BFS) on a graph?',
    options: ['Stack', 'Queue', 'Min-Heap', 'Disjoint Set Union'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 30,
    explanation: 'A FIFO Queue guarantees nodes are explored layer by layer in increasing edge distance.',
    commonMistake: 'Stacks are used in Depth-First Search (DFS), while Priority Queues are used in Dijkstra.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-js-1',
    version: 1,
    type: 'code-output',
    domain: 'software',
    topic: 'JavaScript',
    difficulty: 'Intermediate',
    statement: 'What value is printed to the console?',
    codeSnippet: `const nums = [1, 2, 3];\nconst res = nums.map(n => n * 2).filter(n => n > 2).reduce((a, b) => a + b, 0);\nconsole.log(res);`,
    correctAnswer: '10',
    marks: 4,
    negativeMarks: 0,
    estimatedSeconds: 45,
    explanation: 'map yields [2, 4, 6]; filter(n > 2) yields [4, 6]; reduce sums 4 + 6 = 10.',
    commonMistake: 'Forgetting that filter runs AFTER map, not on the original array.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-fe-1',
    version: 1,
    type: 'mcq',
    domain: 'software',
    topic: 'Frontend',
    difficulty: 'Beginner',
    statement: 'Why should React list items use stable unique IDs as `key` props instead of array indices when reordering is possible?',
    options: [
      'Array indices cause TypeScript build failures',
      'Stable keys preserve correct component state and minimize incorrect DOM reuse',
      'Keys automatically enable server-side rendering',
      'Indices disable CSS hover rules',
    ],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: 'When an item moves, index keys make React believe the same item stayed in place, attaching stale state to the wrong row.',
    commonMistake: 'Index keys are only safe for purely static lists that never reorder, insert, or delete.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-fe-2',
    version: 1,
    type: 'true-false',
    domain: 'software',
    topic: 'Frontend',
    difficulty: 'Beginner',
    statement: 'True or False: Setting explicit `width` and `height` (or `aspect-ratio`) on images helps reduce Cumulative Layout Shift (CLS).',
    options: ['True', 'False'],
    correctAnswer: '0',
    marks: 2,
    negativeMarks: 0,
    estimatedSeconds: 25,
    explanation: 'Reserving layout space before the image loads stops surrounding text and buttons from jumping.',
    commonMistake: 'Lazy loading alone does not reserve box dimensions if width/height are omitted.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  // AI & DATA SCIENCE
  {
    id: 'aq-ml-1',
    version: 1,
    type: 'mcq',
    domain: 'ai-data',
    topic: 'Machine Learning',
    difficulty: 'Beginner',
    statement: 'A classifier scores 98% on training data but 67% on unseen validation data. What is the most likely issue?',
    options: ['Underfitting', 'Overfitting', 'Too few features', 'Zero variance'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 35,
    explanation: 'Memorizing training noise yields high training scores and poor generalization (overfitting).',
    commonMistake: 'Underfitting shows low scores on BOTH training and validation sets.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-ml-2',
    version: 1,
    type: 'mcq',
    domain: 'ai-data',
    topic: 'Machine Learning',
    difficulty: 'Intermediate',
    statement: 'For a fraud detection dataset where only 0.5% of transactions are fraudulent, which metric is most informative?',
    options: ['Raw Accuracy', 'Precision-Recall / F1 Score', 'R² Score', 'Mean Absolute Error'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 45,
    explanation: 'Always predicting "not fraud" achieves 99.5% accuracy while catching zero fraud. Precision, Recall, and F1 expose minority-class performance.',
    commonMistake: 'R² and MAE are regression metrics, not binary classification metrics.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-genai-1',
    version: 1,
    type: 'mcq',
    domain: 'ai-data',
    topic: 'Generative AI',
    difficulty: 'Intermediate',
    statement: 'In a Retrieval-Augmented Generation (RAG) system, what is the primary role of the retriever component?',
    options: [
      'Fine-tune the LLM weights on every request',
      'Fetch relevant external document chunks to ground the prompt context',
      'Replace tokenization inside the model',
      'Guarantee zero latency responses',
    ],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: 'Retrievers search an indexed knowledge base (vector, keyword, or hybrid) so the LLM answers from grounded context.',
    commonMistake: 'RAG does not modify the model weights at inference time.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-ml-3',
    version: 1,
    type: 'true-false',
    domain: 'ai-data',
    topic: 'Data Science',
    difficulty: 'Intermediate',
    statement: 'True or False: Fitting a StandardScaler on the full dataset BEFORE splitting into train and test sets causes data leakage.',
    options: ['True', 'False'],
    correctAnswer: '0',
    marks: 2,
    negativeMarks: 0,
    estimatedSeconds: 30,
    explanation: 'Mean and variance from the test set leak into training preprocessing, inflating validation metrics.',
    commonMistake: 'Always fit scalers/imputers only on the training fold inside a pipeline.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  // ELECTRONICS & CORE
  {
    id: 'aq-dig-1',
    version: 1,
    type: 'mcq',
    domain: 'electronics',
    topic: 'Digital Electronics',
    difficulty: 'Beginner',
    statement: 'Which logic gate outputs HIGH (1) only when an ODD number of its inputs are HIGH?',
    options: ['AND', 'OR', 'XOR', 'XNOR'],
    correctAnswer: '2',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 30,
    explanation: 'XOR implements modulo-2 addition (odd parity detector).',
    commonMistake: 'XNOR outputs HIGH for an EVEN number of HIGH inputs.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-vlsi-1',
    version: 1,
    type: 'mcq',
    domain: 'electronics',
    topic: 'Verilog & RTL',
    difficulty: 'Intermediate',
    statement: 'In Verilog, which assignment operator is recommended inside clocked (`always @(posedge clk)`) sequential blocks?',
    options: ['Blocking (=)', 'Non-blocking (<=)', 'Continuous assign', 'Force'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: 'Non-blocking assignments (<=) schedule RHS updates cleanly at the end of the time step, avoiding race conditions between flip-flops.',
    commonMistake: 'Blocking (=) is recommended for combinational `always @(*)` blocks.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-vlsi-2',
    version: 1,
    type: 'mcq',
    domain: 'electronics',
    topic: 'FPGA & Timing',
    difficulty: 'Advanced',
    statement: 'A setup time violation in static timing analysis (STA) occurs when:',
    options: [
      'Data arrives too late before the capturing clock edge',
      'Data holds constant for too long after the clock edge',
      'The clock period is excessively large',
      'Reset is released synchronously',
    ],
    correctAnswer: '0',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 45,
    explanation: 'Combinational path delay is too long relative to the clock period, so data fails to settle before the setup window.',
    commonMistake: 'Data arriving too early/changing too fast causes a HOLD violation, not a setup violation.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-emb-1',
    version: 1,
    type: 'mcq',
    domain: 'electronics',
    topic: 'Embedded Systems',
    difficulty: 'Intermediate',
    statement: 'In embedded C, why is the `volatile` keyword used for a hardware memory-mapped register?',
    options: [
      'It stores the value in Flash memory',
      'It prevents the compiler from caching/optimizing away reads and writes',
      'It enables interrupt priority automatically',
      'It doubles register bit width',
    ],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: 'Hardware or ISRs can modify the value outside normal program flow, so every access must hit the actual address.',
    commonMistake: '`volatile` does NOT guarantee atomic multi-instruction operations or thread safety.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  // PLACEMENT APTITUDE
  {
    id: 'aq-apt-1',
    version: 1,
    type: 'numerical',
    domain: 'placement',
    topic: 'Quantitative Aptitude',
    difficulty: 'Beginner',
    statement: 'A worker finishes a task in 6 hours, and another finishes the same task in 12 hours. Working together, in how many hours will they finish the task?',
    correctAnswer: '4',
    tolerance: 0.05,
    marks: 4,
    negativeMarks: 0,
    estimatedSeconds: 45,
    explanation: 'Combined rate = 1/6 + 1/12 = 3/12 = 1/4 task per hour, so total time = 4 hours.',
    commonMistake: 'Never average the two times ((6+12)/2 = 9 is incorrect).',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-apt-2',
    version: 1,
    type: 'mcq',
    domain: 'placement',
    topic: 'Percentages',
    difficulty: 'Beginner',
    statement: 'If a price increases by 25% and then decreases by 20%, what is the net percentage change?',
    options: ['0% (no change)', '+5%', '−5%', '+2%'],
    correctAnswer: '0',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 40,
    explanation: '1.25 × 0.80 = 1.00, so the final price equals the original price (0% net change).',
    commonMistake: 'Adding +25% and −20% ignores that the 20% drop applies to the new higher base.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-apt-3',
    version: 1,
    type: 'mcq',
    domain: 'placement',
    topic: 'Probability',
    difficulty: 'Intermediate',
    statement: 'Two fair coins are tossed simultaneously. What is the probability of getting at least one head?',
    options: ['1/4', '1/2', '3/4', '2/3'],
    correctAnswer: '2',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 30,
    explanation: 'Possible outcomes: HH, HT, TH, TT. Three of four outcomes have at least one head (3/4).',
    commonMistake: '1/2 is the probability of getting EXACTLY one head.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
  {
    id: 'aq-apt-4',
    version: 1,
    type: 'mcq',
    domain: 'placement',
    topic: 'Logical Reasoning',
    difficulty: 'Intermediate',
    statement: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
    options: ['40', '42', '44', '46'],
    correctAnswer: '1',
    marks: 4,
    negativeMarks: 1,
    estimatedSeconds: 35,
    explanation: 'Differences are +4, +6, +8, +10, so next difference is +12 → 30 + 12 = 42 (n × (n+1)).',
    commonMistake: 'Confusing the series with constant differences.',
    lessonHref: '/courses',
    sourceLabel: 'Syllabus Original Bank v1',
    lastReviewed: '2026-12-01',
  },
];

export const ARENA_TESTS: ArenaTest[] = [
  {
    id: 'test-backend-core',
    slug: 'backend-engineer-assessment',
    title: 'Backend Engineer Assessment',
    subtitle: 'REST APIs, HTTP semantics, SQL indexing, and caching fundamentals.',
    domain: 'software',
    domainLabel: 'Software Development',
    format: 'role',
    formatLabel: 'Role Assessment',
    difficulty: 'Intermediate',
    durationMinutes: 12,
    markingPolicy: 'negative',
    topics: ['REST APIs', 'SQL', 'System Design', 'DSA'],
    questionIds: ['aq-http-1', 'aq-http-2', 'aq-sql-1', 'aq-sql-2', 'aq-sys-1', 'aq-dsa-1'],
    roleTag: 'Backend Engineer',
    featured: true,
  },
  {
    id: 'test-frontend-quick',
    slug: 'frontend-quick-practice',
    title: 'Frontend & JS Quick Practice',
    subtitle: 'Fast diagnostic covering React keys, Core Web Vitals, and JS arrays.',
    domain: 'software',
    domainLabel: 'Software Development',
    format: 'quick',
    formatLabel: 'Quick Practice',
    difficulty: 'Beginner',
    durationMinutes: 6,
    markingPolicy: 'standard',
    topics: ['Frontend', 'JavaScript', 'REST APIs'],
    questionIds: ['aq-fe-1', 'aq-fe-2', 'aq-js-1', 'aq-http-1', 'aq-dsa-1'],
    roleTag: 'Frontend Developer',
    isNew: true,
  },
  {
    id: 'test-dsa-sprint',
    slug: 'dsa-fundamentals-sprint',
    title: 'DSA & Code Output Sprint',
    subtitle: 'Core complexity, graph traversal, and practical JavaScript output tracing.',
    domain: 'software',
    domainLabel: 'Software Development',
    format: 'topic',
    formatLabel: 'Topic Test',
    difficulty: 'Intermediate',
    durationMinutes: 8,
    markingPolicy: 'standard',
    topics: ['DSA', 'JavaScript', 'SQL'],
    questionIds: ['aq-dsa-1', 'aq-dsa-2', 'aq-js-1', 'aq-sql-2'],
    roleTag: 'Software Engineer',
  },
  {
    id: 'test-ai-foundations',
    slug: 'ai-ml-foundations',
    title: 'AI, ML & RAG Assessment',
    subtitle: 'Overfitting, imbalanced metrics, data leakage, and RAG architectures.',
    domain: 'ai-data',
    domainLabel: 'AI & Data Science',
    format: 'skill',
    formatLabel: 'Skill Assessment',
    difficulty: 'Intermediate',
    durationMinutes: 10,
    markingPolicy: 'negative',
    topics: ['Machine Learning', 'Generative AI', 'Data Science'],
    questionIds: ['aq-ml-1', 'aq-ml-2', 'aq-genai-1', 'aq-ml-3', 'aq-sql-1'],
    roleTag: 'AI / ML Engineer',
    featured: true,
    isNew: true,
  },
  {
    id: 'test-vlsi-fpga',
    slug: 'vlsi-fpga-core-test',
    title: 'VLSI, FPGA & Embedded Core',
    subtitle: 'Digital logic, Verilog non-blocking assignments, STA setup timing, and volatile C.',
    domain: 'electronics',
    domainLabel: 'Electronics & Core',
    format: 'role',
    formatLabel: 'Role Assessment',
    difficulty: 'Advanced',
    durationMinutes: 10,
    markingPolicy: 'negative',
    topics: ['Digital Electronics', 'Verilog & RTL', 'FPGA & Timing', 'Embedded Systems'],
    questionIds: ['aq-dig-1', 'aq-vlsi-1', 'aq-vlsi-2', 'aq-emb-1'],
    roleTag: 'VLSI / FPGA Engineer',
    featured: true,
  },
  {
    id: 'test-campus-aptitude',
    slug: 'campus-placement-aptitude',
    title: 'Campus Placement Aptitude Mock',
    subtitle: 'Work & time, percentages, probability, and number series for screening rounds.',
    domain: 'placement',
    domainLabel: 'Placement Aptitude',
    format: 'company-style',
    formatLabel: 'Company-Style Practice',
    difficulty: 'Beginner',
    durationMinutes: 10,
    markingPolicy: 'standard',
    topics: ['Quantitative Aptitude', 'Percentages', 'Probability', 'Logical Reasoning'],
    questionIds: ['aq-apt-1', 'aq-apt-2', 'aq-apt-3', 'aq-apt-4'],
    companyTag: 'IT Services & Campus Archetype',
    disclaimer: 'Syllabus-designed practice assessment — not an official employer exam.',
  },
  {
    id: 'test-product-style',
    slug: 'product-engineering-style-mock',
    title: 'Product Engineering Style Mock',
    subtitle: 'Combined DSA, backend design, SQL, and ML evaluation screening practice.',
    domain: 'software',
    domainLabel: 'Software Development',
    format: 'company-style',
    formatLabel: 'Company-Style Practice',
    difficulty: 'Advanced',
    durationMinutes: 16,
    markingPolicy: 'negative',
    topics: ['DSA', 'System Design', 'SQL', 'Machine Learning', 'REST APIs'],
    questionIds: ['aq-dsa-1', 'aq-dsa-2', 'aq-sys-1', 'aq-sql-2', 'aq-http-2', 'aq-js-1', 'aq-ml-2'],
    companyTag: 'Product Tech Archetype',
    disclaimer: 'Syllabus-designed practice assessment — not affiliated with any specific employer.',
  },
  {
    id: 'test-full-placement',
    slug: 'full-placement-readiness-mock',
    title: 'Full Campus Placement Mock',
    subtitle: 'Comprehensive mix of aptitude, software fundamentals, AI basics, and core CS.',
    domain: 'placement',
    domainLabel: 'Placement Aptitude',
    format: 'full',
    formatLabel: 'Full Placement Mock',
    difficulty: 'Intermediate',
    durationMinutes: 20,
    markingPolicy: 'negative',
    topics: ['Quantitative Aptitude', 'REST APIs', 'SQL', 'DSA', 'Frontend', 'Machine Learning'],
    questionIds: ['aq-apt-1', 'aq-apt-2', 'aq-apt-3', 'aq-apt-4', 'aq-http-1', 'aq-sql-1', 'aq-dsa-1', 'aq-fe-1', 'aq-ml-1', 'aq-js-1'],
    featured: true,
  },
];

export const ARENA_SERIES: ArenaSeries[] = [
  {
    id: 'series-software',
    title: 'Software Placement Series',
    domain: 'software',
    description: 'Progressive path from frontend quick checks to backend systems and full placement mocks.',
    testIds: ['test-frontend-quick', 'test-dsa-sprint', 'test-backend-core', 'test-full-placement'],
    estimatedHours: 1.5,
    level: 'Intermediate',
  },
  {
    id: 'series-ai',
    title: 'AI & Data Readiness Series',
    domain: 'ai-data',
    description: 'Validate ML evaluation, leakage prevention, RAG concepts, and SQL skills.',
    testIds: ['test-ai-foundations', 'test-product-style'],
    estimatedHours: 0.75,
    level: 'Intermediate',
  },
  {
    id: 'series-core',
    title: 'Core Electronics & FPGA Series',
    domain: 'electronics',
    description: 'Sharpen digital logic, RTL coding, static timing, and embedded C essentials.',
    testIds: ['test-vlsi-fpga', 'test-campus-aptitude'],
    estimatedHours: 0.6,
    level: 'Advanced',
  },
];

export const STORAGE_KEYS = {
  attempts: 'syllabus-test-arena-attempts-v1',
  savedTests: 'syllabus-test-arena-saved-tests-v1',
  daily: 'syllabus-test-arena-daily-v1',
  revision: 'syllabus-test-arena-revision-v1',
};

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailyChallengeTest(): ArenaTest {
  const dayNum = Number(getTodayKey().replaceAll('-', ''));
  const count = 5;
  const start = dayNum % ARENA_QUESTIONS.length;
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(ARENA_QUESTIONS[(start + i * 3) % ARENA_QUESTIONS.length].id);
  }
  return {
    id: `daily-${getTodayKey()}`,
    slug: `daily-challenge-${getTodayKey()}`,
    title: `Daily Challenge · ${getTodayKey()}`,
    subtitle: '5 curated mixed-domain questions to maintain your daily preparation streak.',
    domain: 'placement',
    domainLabel: 'Daily Practice',
    format: 'daily',
    formatLabel: 'Daily Challenge',
    difficulty: 'Intermediate',
    durationMinutes: 8,
    markingPolicy: 'standard',
    topics: Array.from(new Set(picked.map((id) => ARENA_QUESTIONS.find((q) => q.id === id)?.topic ?? 'General'))),
    questionIds: picked,
  };
}

export function isCorrectResponse(q: ArenaQuestion, response: string | undefined): boolean {
  if (response === undefined || response.trim() === '') { return false; }
  if (q.type === 'numerical') {
    const val = Number(response.trim());
    const target = Number(q.correctAnswer);
    if (Number.isNaN(val) || Number.isNaN(target)) { return false; }
    return Math.abs(val - target) <= (q.tolerance ?? 0.01);
  }
  return response.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
}

export function gradeAttempt(attempt: ArenaAttempt): ArenaAttempt {
  const qMap = new Map(ARENA_QUESTIONS.map((q) => [q.id, q]));
  let awardedMarks = 0;
  let maxMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const topicAgg = new Map<string, { correct: number; total: number }>();
  const diffAgg = new Map<ArenaDifficulty, { correct: number; total: number }>();

  for (const id of attempt.questionIds) {
    const q = qMap.get(id);
    if (!q) { continue; }
    maxMarks += q.marks;
    const t = topicAgg.get(q.topic) ?? { correct: 0, total: 0 };
    t.total += 1;
    const d = diffAgg.get(q.difficulty) ?? { correct: 0, total: 0 };
    d.total += 1;

    const resp = attempt.responses[id];
    if (resp === undefined || resp.trim() === '') {
      unansweredCount += 1;
    } else if (isCorrectResponse(q, resp)) {
      correctCount += 1;
      awardedMarks += q.marks;
      t.correct += 1;
      d.correct += 1;
    } else {
      incorrectCount += 1;
      if (attempt.markingPolicy === 'negative') {
        awardedMarks -= q.negativeMarks;
      }
    }
    topicAgg.set(q.topic, t);
    diffAgg.set(q.difficulty, d);
  }

  const evaluatedAttempted = correctCount + incorrectCount;
  const totalQuestions = attempt.questionIds.length;
  const accuracyPct = evaluatedAttempted > 0 ? Math.round((correctCount / evaluatedAttempted) * 100) : 0;
  const completionPct = totalQuestions > 0 ? Math.round((evaluatedAttempted / totalQuestions) * 100) : 0;
  const now = new Date();
  const timeTakenSec = Math.max(1, Math.round((now.getTime() - new Date(attempt.startedAt).getTime()) / 1000));

  return {
    ...attempt,
    status: 'completed',
    submittedAt: now.toISOString(),
    awardedMarks: Math.max(0, Number(awardedMarks.toFixed(2))),
    maxMarks,
    correctCount,
    incorrectCount,
    unansweredCount,
    accuracyPct,
    completionPct,
    timeTakenSec,
    topicStats: Array.from(topicAgg.entries()).map(([topic, v]) => ({
      topic,
      correct: v.correct,
      total: v.total,
      pct: Math.round((v.correct / Math.max(1, v.total)) * 100),
    })),
    difficultyStats: Array.from(diffAgg.entries()).map(([difficulty, v]) => ({
      difficulty,
      correct: v.correct,
      total: v.total,
      pct: Math.round((v.correct / Math.max(1, v.total)) * 100),
    })),
  };
}

export function buildCustomTest(params: {
  domain: 'all' | ArenaDomain;
  difficulty: 'all' | ArenaDifficulty;
  count: number;
  durationMinutes: number;
  markingPolicy: MarkingPolicyId;
  onlyQuestionIds?: string[];
  title?: string;
}): { test: ArenaTest | null; availableCount: number } {
  let pool = ARENA_QUESTIONS.slice();
  if (params.onlyQuestionIds) {
    const allowed = new Set(params.onlyQuestionIds);
    pool = pool.filter((q) => allowed.has(q.id));
  } else {
    if (params.domain !== 'all') {
      pool = pool.filter((q) => q.domain === params.domain);
    }
    if (params.difficulty !== 'all') {
      pool = pool.filter((q) => q.difficulty === params.difficulty);
    }
  }
  const availableCount = pool.length;
  if (!availableCount) { return { test: null, availableCount: 0 }; }
  const picked = pool.slice(0, Math.max(1, Math.min(params.count, availableCount)));
  return {
    availableCount,
    test: {
      id: `custom-${Date.now()}`,
      slug: `custom-test-${Date.now()}`,
      title: params.title ?? `Custom Assessment (${picked.length} Qs)`,
      subtitle: 'Generated strictly from the reviewed Syllabus question bank.',
      domain: params.domain === 'all' ? 'software' : params.domain,
      domainLabel: params.domain === 'all' ? 'Mixed Domains' : ARENA_DOMAINS.find((d) => d.id === params.domain)?.label ?? 'Custom',
      format: 'topic',
      formatLabel: 'Custom Test',
      difficulty: params.difficulty === 'all' ? 'Intermediate' : params.difficulty,
      durationMinutes: params.durationMinutes,
      markingPolicy: params.markingPolicy,
      topics: Array.from(new Set(picked.map((q) => q.topic))),
      questionIds: picked.map((q) => q.id),
    },
  };
}

export function safeReadJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') { return fallback; }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) { return fallback; }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}
