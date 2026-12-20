export type SimCategory = 'software' | 'data' | 'core' | 'cloud';

export type SimRoundType = 'aptitude' | 'technical' | 'coding' | 'interview' | 'hr';

export interface SimMCQ {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
}

export interface SimCodingPrompt {
  id: string;
  title: string;
  prompt: string;
  constraints: string[];
  exampleInput: string;
  exampleOutput: string;
  expectedConcepts: string[];
  timeMinutes: number;
  starterCode: string;
}

export interface SimInterviewPrompt {
  id: string;
  q: string;
  keywords: string[];
  category: 'technical' | 'hr';
  tip: string;
}

export interface SimRole {
  id: string;
  title: string;
  category: SimCategory;
  categoryLabel: string;
  level: 'Entry-Level / Fresher' | 'Early Career (0–2 yrs)';
  summary: string;
  coreSkills: string[];
  recommendedMinutes: number;
  roundsCount: number;
  salaryContext: string;
  aptitudeIds: string[];
  technicalIds: string[];
  codingId: string;
  interviewIds: string[];
  hrIds: string[];
}

export interface SimTemplate {
  id: 'quick' | 'full' | 'campus' | 'hr-focus';
  name: string;
  tagline: string;
  credits: number;
  rounds: SimRoundType[];
  durationLabel: string;
  badge?: string;
}

export interface CompanyGuide {
  id: string;
  name: string;
  sector: string;
  typicalRounds: string[];
  focusAreas: string[];
  prepTip: string;
  suggestedRoleId: string;
  disclaimer: string;
}

export interface CreditTx {
  id: string;
  timestamp: string;
  delta: number;
  reason: string;
  balanceAfter: number;
}

export interface WalletState {
  balance: number;
  initialized: boolean;
  transactions: CreditTx[];
}

export interface RoundResult {
  round: SimRoundType;
  label: string;
  score: number;
  maxScore: number;
  attempted: number;
  total: number;
  summary: string;
  weakTopics: string[];
  completedAt: string;
}

export interface SimulationRecord {
  id: string;
  roleId: string;
  roleTitle: string;
  templateId: SimTemplate['id'];
  templateName: string;
  completedAt: string;
  creditsUsed: number;
  rounds: RoundResult[];
  overallScore: number;
  readinessBand: 'Strong Practice Signal' | 'Developing' | 'Needs Focused Prep';
  coveragePct: number;
}

export const ROUND_META: Record<SimRoundType, { label: string; short: string; weight: number; description: string }> = {
  aptitude: {
    label: 'Aptitude & Reasoning',
    short: 'Aptitude',
    weight: 0.15,
    description: 'Timed quantitative, probability, and logical reasoning questions.',
  },
  technical: {
    label: 'Technical Assessment',
    short: 'Technical',
    weight: 0.25,
    description: 'Core domain MCQs covering fundamentals, trade-offs, and debugging.',
  },
  coding: {
    label: 'Coding / Case Challenge',
    short: 'Coding',
    weight: 0.2,
    description: 'Structured problem solving evaluated on approach, edge cases, and complexity.',
  },
  interview: {
    label: 'Technical Interview',
    short: 'Interview',
    weight: 0.25,
    description: 'Voice or typed role-specific answers scored on relevance, depth, and clarity.',
  },
  hr: {
    label: 'HR & Behavioral Round',
    short: 'HR Round',
    weight: 0.15,
    description: 'Situational and STAR-structured behavioral questions.',
  },
};

export const SIM_TEMPLATES: SimTemplate[] = [
  {
    id: 'quick',
    name: 'Quick Practice',
    tagline: 'Rapid diagnostic across aptitude and technical fundamentals.',
    credits: 1,
    rounds: ['aptitude', 'technical'],
    durationLabel: '15–20 mins',
  },
  {
    id: 'full',
    name: 'Full Hiring Simulation',
    tagline: 'Complete 4-stage flow from screening test to behavioral round.',
    credits: 2,
    rounds: ['technical', 'coding', 'interview', 'hr'],
    durationLabel: '45–60 mins',
    badge: 'Recommended',
  },
  {
    id: 'campus',
    name: 'Campus Placement Drive',
    tagline: 'All 5 classic placement rounds including quantitative aptitude.',
    credits: 2,
    rounds: ['aptitude', 'technical', 'coding', 'interview', 'hr'],
    durationLabel: '60–75 mins',
    badge: 'Complete',
  },
  {
    id: 'hr-focus',
    name: 'HR & Interview Focus',
    tagline: 'Deep communication practice for upcoming interview days.',
    credits: 1,
    rounds: ['interview', 'hr'],
    durationLabel: '20–30 mins',
  },
];

export const APTITUDE_BANK: SimMCQ[] = [
  {
    id: 'apt-1',
    question: 'A server processes 120 requests in 4 seconds. At the same rate, how many requests can it process in 15 seconds?',
    options: ['420', '450', '480', '360'],
    correctIndex: 1,
    topic: 'Ratios & Rate',
    difficulty: 'Easy',
    explanation: 'Rate = 120 / 4 = 30 requests/sec. In 15 seconds: 30 × 15 = 450 requests.',
  },
  {
    id: 'apt-2',
    question: 'Two fair dice are thrown together. What is the probability that the sum is exactly 7?',
    options: ['1/6', '1/9', '1/12', '5/36'],
    correctIndex: 0,
    topic: 'Probability',
    difficulty: 'Easy',
    explanation: 'There are 6 favorable pairs ((1,6),(2,5),(3,4),(4,3),(5,2),(6,1)) out of 36 outcomes → 6/36 = 1/6.',
  },
  {
    id: 'apt-3',
    question: 'A dataset size grows by 20% in month 1 and decreases by 20% in month 2. Compared to the original size, the final size is:',
    options: ['Same as original', '4% smaller', '4% larger', '2% smaller'],
    correctIndex: 1,
    topic: 'Percentages',
    difficulty: 'Medium',
    explanation: '1.20 × 0.80 = 0.96, which is 4% smaller than the original size.',
  },
  {
    id: 'apt-4',
    question: 'If all Engineers are Analysts and some Analysts are Designers, which conclusion MUST be true?',
    options: [
      'All Designers are Engineers',
      'Some Engineers are Designers',
      'No conclusion linking Engineers and Designers follows',
      'All Analysts are Engineers',
    ],
    correctIndex: 2,
    topic: 'Logical Deduction',
    difficulty: 'Medium',
    explanation: 'The Designers subset could overlap only with non-Engineer Analysts, so no guaranteed link exists.',
  },
  {
    id: 'apt-5',
    question: 'Pipe A fills a tank in 6 hours and Pipe B fills it in 12 hours. Working together, how long do they take?',
    options: ['3 hours', '4 hours', '4.5 hours', '5 hours'],
    correctIndex: 1,
    topic: 'Work & Time',
    difficulty: 'Easy',
    explanation: 'Combined rate = 1/6 + 1/12 = 3/12 = 1/4 tank/hour → 4 hours.',
  },
  {
    id: 'apt-6',
    question: 'Find the next number in the sequence: 3, 6, 11, 18, 27, ?',
    options: ['36', '38', '40', '42'],
    correctIndex: 1,
    topic: 'Number Series',
    difficulty: 'Easy',
    explanation: 'Differences are +3, +5, +7, +9, so the next difference is +11 → 27 + 11 = 38.',
  },
];

export const TECHNICAL_BANK: SimMCQ[] = [
  {
    id: 'tech-be-1',
    question: 'Which HTTP status code is most appropriate when a client submits valid credentials but lacks permission for a resource?',
    options: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '409 Conflict'],
    correctIndex: 1,
    topic: 'HTTP & APIs',
    difficulty: 'Easy',
    explanation: '401 indicates missing/invalid authentication, while 403 means authenticated but not authorized.',
  },
  {
    id: 'tech-be-2',
    question: 'What is the primary purpose of adding a database B-tree index on a frequently filtered column?',
    options: [
      'Reduce disk storage used by the table',
      'Speed up reads by avoiding full table scans',
      'Guarantee ACID compliance for transactions',
      'Automatically compress JSON payloads',
    ],
    correctIndex: 1,
    topic: 'Databases',
    difficulty: 'Easy',
    explanation: 'Indexes trade a small write/storage overhead for much faster lookups (O(log n) vs O(n)).',
  },
  {
    id: 'tech-be-3',
    question: 'Which property ensures that repeating an HTTP PUT request produces the same server state?',
    options: ['Atomicity', 'Idempotency', 'Concurrency', 'Polymorphism'],
    correctIndex: 1,
    topic: 'System Design',
    difficulty: 'Medium',
    explanation: 'Idempotent operations can be safely retried without creating duplicate side effects.',
  },
  {
    id: 'tech-fe-1',
    question: 'In React, why should list items use stable unique keys instead of array indexes when items can be reordered?',
    options: [
      'Array indexes cause JavaScript syntax errors',
      'Stable keys help React reconcile DOM nodes accurately and avoid state bugs',
      'Keys automatically memoize child functions',
      'Indexes disable CSS transitions',
    ],
    correctIndex: 1,
    topic: 'React',
    difficulty: 'Easy',
    explanation: 'Unstable index keys can bind preserved component state to the wrong item after reorder/insert/delete.',
  },
  {
    id: 'tech-fe-2',
    question: 'Which Core Web Vital specifically measures visual layout stability during page load?',
    options: ['LCP', 'INP', 'CLS', 'TTFB'],
    correctIndex: 2,
    topic: 'Web Performance',
    difficulty: 'Easy',
    explanation: 'Cumulative Layout Shift (CLS) quantifies unexpected visual shifts of page elements.',
  },
  {
    id: 'tech-fe-3',
    question: 'What does `aria-live="polite"` do for screen reader users?',
    options: [
      'Interrupts current speech immediately',
      'Announces dynamic DOM updates when the user is idle',
      'Hides an element from assistive technologies',
      'Moves keyboard focus to the element automatically',
    ],
    correctIndex: 1,
    topic: 'Accessibility',
    difficulty: 'Medium',
    explanation: 'Polite live regions wait until the screen reader finishes its current announcement.',
  },
  {
    id: 'tech-dsa-1',
    question: 'What is the average time complexity of searching for a key in a well-distributed hash table?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
    topic: 'Data Structures',
    difficulty: 'Easy',
    explanation: 'With a good hash function and load factor, lookups take constant O(1) expected time.',
  },
  {
    id: 'tech-dsa-2',
    question: 'Which algorithm finds the shortest path in a weighted graph with non-negative edge weights?',
    options: ['Depth-First Search', 'Dijkstra’s Algorithm', 'Kruskal’s Algorithm', 'Binary Search'],
    correctIndex: 1,
    topic: 'Algorithms',
    difficulty: 'Medium',
    explanation: 'Dijkstra greedily relaxes the closest unvisited node using a priority queue when weights ≥ 0.',
  },
  {
    id: 'tech-ml-1',
    question: 'When a model achieves 99% training accuracy but 68% validation accuracy, it is most likely:',
    options: ['Underfitting', 'Overfitting', 'Properly regularized', 'Missing a learning rate'],
    correctIndex: 1,
    topic: 'Machine Learning',
    difficulty: 'Easy',
    explanation: 'A large gap between training and validation performance indicates overfitting to training noise.',
  },
  {
    id: 'tech-ml-2',
    question: 'Which evaluation metric is most informative on a heavily imbalanced binary classification dataset (1% positive class)?',
    options: ['Raw accuracy', 'Precision-Recall / F1 score', 'Mean squared error', 'R² score'],
    correctIndex: 1,
    topic: 'Model Evaluation',
    difficulty: 'Medium',
    explanation: 'Accuracy can be 99% by always predicting negative; Precision, Recall, and F1 reflect minority class quality.',
  },
  {
    id: 'tech-core-1',
    question: 'In digital electronics, which circuit avoids race-around conditions seen in level-triggered JK flip-flops?',
    options: ['Combinational mux', 'Master-slave or edge-triggered JK flip-flop', 'Half adder', 'Priority encoder'],
    correctIndex: 1,
    topic: 'Digital Logic',
    difficulty: 'Medium',
    explanation: 'Edge-triggered or master-slave designs sample inputs only at clock transitions, preventing toggling.',
  },
  {
    id: 'tech-core-2',
    question: 'In Verilog/SystemVerilog, which assignment operator should generally be used for sequential (clocked) always blocks?',
    options: ['Blocking (=)', 'Non-blocking (<=)', 'Continuous assign', 'Force assignment'],
    correctIndex: 1,
    topic: 'RTL / FPGA',
    difficulty: 'Medium',
    explanation: 'Non-blocking assignments (<=) schedule updates at the end of the time step and prevent simulation race conditions.',
  },
  {
    id: 'tech-core-3',
    question: 'Setup time violation in static timing analysis (STA) occurs when:',
    options: [
      'Data arrives too late before the capturing clock edge',
      'Data changes too slowly after power-on reset',
      'Clock frequency is too low',
      'Output capacitance is zero',
    ],
    correctIndex: 0,
    topic: 'Timing Analysis',
    difficulty: 'Hard',
    explanation: 'Data must arrive and remain stable for the setup window before the active clock edge.',
  },
  {
    id: 'tech-cloud-1',
    question: 'What is the primary benefit of a Kubernetes Readiness Probe compared to a Liveness Probe?',
    options: [
      'Restarts the container immediately on failure',
      'Removes the pod from Service traffic rotation until it can handle requests',
      'Increases container CPU limits',
      'Encrypts environment secrets',
    ],
    correctIndex: 1,
    topic: 'Cloud & Kubernetes',
    difficulty: 'Medium',
    explanation: 'Readiness gates incoming traffic without restarting a healthy process that is still warming up.',
  },
  {
    id: 'tech-sql-1',
    question: 'Which SQL clause filters grouped aggregate results (such as COUNT(*) > 5)?',
    options: ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'],
    correctIndex: 1,
    topic: 'SQL & Analytics',
    difficulty: 'Easy',
    explanation: 'WHERE filters rows before aggregation; HAVING filters groups after aggregation.',
  },
  {
    id: 'tech-sql-2',
    question: 'Which join returns all rows from the left table and matched rows from the right table (NULL when unmatched)?',
    options: ['INNER JOIN', 'LEFT OUTER JOIN', 'CROSS JOIN', 'SELF JOIN'],
    correctIndex: 1,
    topic: 'SQL & Analytics',
    difficulty: 'Easy',
    explanation: 'LEFT JOIN preserves every row from the left table regardless of whether a right match exists.',
  },
];

export const CODING_PROMPTS: Record<string, SimCodingPrompt> = {
  'code-api-rate': {
    id: 'code-api-rate',
    title: 'Design a Per-User Rate Limiter',
    prompt: 'Implement or describe a function `allowRequest(userId, timestampSec)` that allows at most 5 requests per 60-second rolling window per user.',
    constraints: ['Handle concurrent or repeated requests from the same user.', 'Evict expired timestamps so memory does not grow unbounded.', 'State time and space complexity clearly.'],
    exampleInput: 'user="u1", timestamps=[0, 10, 20, 30, 40, 50]',
    exampleOutput: '[true, true, true, true, true, false]',
    expectedConcepts: ['sliding window', 'queue', 'map', 'timestamp', 'complexity', 'o(1)', 'o(n)', 'evict', 'memory', 'edge case'],
    timeMinutes: 15,
    starterCode: `function allowRequest(userId: string, nowSec: number): boolean {\n  // Store recent timestamps per user and evict entries older than 60s\n  return true;\n}`,
  },
  'code-debounce': {
    id: 'code-debounce',
    title: 'Implement Search Input Debounce',
    prompt: 'Write a `debounce(fn, delayMs)` helper that delays invoking `fn` until after `delayMs` milliseconds have elapsed since the last call.',
    constraints: ['Clear any pending timer on rapid calls.', 'Preserve arguments passed to the debounced function.', 'Explain how it improves frontend performance.'],
    exampleInput: 'Calls at 0ms, 100ms, 200ms with delay=300ms',
    exampleOutput: 'fn executes once at 500ms',
    expectedConcepts: ['settimeout', 'cleartimeout', 'closure', 'timer', 'args', 'performance', 'cleanup', 'cancel'],
    timeMinutes: 12,
    starterCode: `function debounce<T extends (...args: unknown[]) => void>(fn: T, delayMs: number) {\n  let timer: ReturnType<typeof setTimeout> | null = null;\n  return (...args: Parameters<T>) => {\n    // Reset timer and invoke fn after delayMs\n  };\n}`,
  },
  'code-two-sum': {
    id: 'code-two-sum',
    title: 'Two Sum in Linear Time',
    prompt: 'Given an integer array `nums` and an integer `target`, return indices of two numbers that add up to `target` without using the same element twice.',
    constraints: ['Aim for O(n) time complexity.', 'Handle negative numbers and duplicate values.', 'Return an empty array or null if no pair exists.'],
    exampleInput: 'nums = [2, 7, 11, 15], target = 9',
    exampleOutput: '[0, 1]',
    expectedConcepts: ['hash', 'map', 'complement', 'o(n)', 'space', 'duplicate', 'edge', 'loop'],
    timeMinutes: 12,
    starterCode: `function twoSum(nums: number[], target: number): number[] {\n  const seen = new Map<number, number>();\n  // Check complement = target - nums[i]\n  return [];\n}`,
  },
  'code-ml-pipeline': {
    id: 'code-ml-pipeline',
    title: 'Prevent Data Leakage in ML Validation',
    prompt: 'Outline a Python/scikit-learn pipeline to train a classifier on tabular data with missing values, scaled features, and imbalanced classes without data leakage.',
    constraints: ['Split before fitting preprocessors.', 'Choose an appropriate validation metric.', 'Explain how you would tune thresholds or hyperparameters.'],
    exampleInput: 'Tabular dataset (50k rows, 3% positive class, missing numeric values)',
    exampleOutput: 'Pipeline using train/test split + StratifiedKFold + Imputer + Scaler + PR-AUC/F1',
    expectedConcepts: ['split', 'pipeline', 'leakage', 'stratified', 'imputer', 'scaler', 'f1', 'precision', 'recall', 'cross-validation'],
    timeMinutes: 15,
    starterCode: `# Outline your leakage-free preprocessing + training pipeline\n# 1. Split train/test first\n# 2. Fit imputer/scaler inside Pipeline\n# 3. Evaluate with StratifiedKFold & PR-AUC/F1`,
  },
  'code-fsm-verilog': {
    id: 'code-fsm-verilog',
    title: '1011 Sequence Detector FSM',
    prompt: 'Describe or write a Verilog/SystemVerilog Mealy or Moore FSM that detects the overlapping serial bit sequence `1011` on input `x`.',
    constraints: ['Define states clearly including reset state.', 'Handle overlapping sequences (e.g., 1011011).', 'Specify synchronous vs asynchronous reset behavior.'],
    exampleInput: 'x = 1 0 1 1 0 1 1',
    exampleOutput: 'y pulses high at cycles 4 and 7',
    expectedConcepts: ['state', 'reset', 'moore', 'mealy', 'non-blocking', 'posedge', 'overlap', 'case', 'transition'],
    timeMinutes: 15,
    starterCode: `// Define states: IDLE, S1, S10, S101\n// Use posedge clk and non-blocking (<=) for state transitions`,
  },
  'code-sql-cohort': {
    id: 'code-sql-cohort',
    title: 'Top Performing Products SQL Query',
    prompt: 'Write a SQL query to find the top 3 products by revenue inside each category for the last 30 days, handling ties cleanly.',
    constraints: ['Use a CTE or window function.', 'Filter out refunded or cancelled orders.', 'Explain how an index helps this query run faster.'],
    exampleInput: 'orders(id, product_id, category, amount, status, created_at)',
    exampleOutput: 'Rows ranked 1..3 per category using DENSE_RANK() or ROW_NUMBER()',
    expectedConcepts: ['cte', 'window', 'partition by', 'rank', 'row_number', 'where', 'group by', 'index', 'status'],
    timeMinutes: 12,
    starterCode: `WITH recent_sales AS (\n  -- Filter last 30 days and aggregate revenue per product & category\n  SELECT 1\n)\nSELECT * FROM recent_sales;`,
  },
};

export const INTERVIEW_PROMPTS: Record<string, SimInterviewPrompt> = {
  'int-be-1': {
    id: 'int-be-1',
    q: 'How would you design a reliable API endpoint that processes payment webhooks without duplicating transactions?',
    keywords: ['idempotency', 'webhook', 'signature', 'retry', 'database', 'transaction', 'queue', 'status'],
    category: 'technical',
    tip: 'Cover signature verification, idempotency keys, atomic DB transactions, and returning 2xx quickly.',
  },
  'int-fe-1': {
    id: 'int-fe-1',
    q: 'A dashboard page becomes sluggish when rendering 5,000 table rows. How would you diagnose and optimize it?',
    keywords: ['virtualization', 'pagination', 'profiler', 'memo', 're-render', 'debounce', 'bundle', 'dom'],
    category: 'technical',
    tip: 'Measure first with React DevTools Profiler, then discuss pagination/virtualization and avoiding unnecessary renders.',
  },
  'int-dsa-1': {
    id: 'int-dsa-1',
    q: 'Explain the trade-offs between caching data in memory (Redis) versus querying PostgreSQL directly.',
    keywords: ['latency', 'invalidation', 'ttl', 'consistency', 'memory', 'read', 'database', 'stale'],
    category: 'technical',
    tip: 'Contrast read latency and load reduction against cache invalidation complexity and staleness.',
  },
  'int-ml-1': {
    id: 'int-ml-1',
    q: 'Your model performed well in offline testing but degraded after deployment. What steps do you take to investigate?',
    keywords: ['drift', 'monitoring', 'distribution', 'pipeline', 'feature', 'latency', 'data', 'retrain'],
    category: 'technical',
    tip: 'Check data/feature drift, training-serving skew, label delays, and segment-level errors.',
  },
  'int-core-1': {
    id: 'int-core-1',
    q: 'What is metastability in digital circuits and how do you safely pass a signal across two asynchronous clock domains?',
    keywords: ['metastability', 'synchronizer', 'flip-flop', 'cdc', 'fifo', 'clock', 'mtbf', 'setup'],
    category: 'technical',
    tip: 'Mention two-flip-flop synchronizers for single-bit signals and async FIFOs / handshakes for multi-bit buses.',
  },
  'int-data-1': {
    id: 'int-data-1',
    q: 'Stakeholders say weekly sign-up metrics dropped 18% overnight. How do you investigate before proposing fixes?',
    keywords: ['tracking', 'segment', 'funnel', 'cohort', 'query', 'pipeline', 'channel', 'data'],
    category: 'technical',
    tip: 'Validate tracking/ETL health first, then slice by channel, device, region, and funnel step.',
  },
  'hr-1': {
    id: 'hr-1',
    q: 'Tell me about a time you faced an unexpected technical or team obstacle and how you handled it.',
    keywords: ['situation', 'task', 'action', 'result', 'team', 'learned', 'impact', 'deadline'],
    category: 'hr',
    tip: 'Use STAR format (Situation, Task, Action, Result) with one concrete metric or outcome.',
  },
  'hr-2': {
    id: 'hr-2',
    q: 'Why are you interested in this role, and what skills are you actively building to succeed here?',
    keywords: ['role', 'project', 'learning', 'skills', 'growth', 'impact', 'team', 'goal'],
    category: 'hr',
    tip: 'Connect a specific project you built with the role’s core responsibilities.',
  },
};

export const SIM_ROLES: SimRole[] = [
  {
    id: 'backend-engineer',
    title: 'Backend Engineer',
    category: 'software',
    categoryLabel: 'Software Engineering',
    level: 'Entry-Level / Fresher',
    summary: 'APIs, relational databases, concurrency, caching, and reliable service architecture.',
    coreSkills: ['REST APIs', 'SQL & Indexing', 'Idempotency', 'Data Structures', 'Testing'],
    recommendedMinutes: 50,
    roundsCount: 4,
    salaryContext: 'Typical fresher practice target',
    aptitudeIds: ['apt-1', 'apt-2', 'apt-3', 'apt-5'],
    technicalIds: ['tech-be-1', 'tech-be-2', 'tech-be-3', 'tech-dsa-1', 'tech-sql-1'],
    codingId: 'code-api-rate',
    interviewIds: ['int-be-1'],
    hrIds: ['hr-1'],
  },
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'software',
    categoryLabel: 'Software Engineering',
    level: 'Entry-Level / Fresher',
    summary: 'Modern React/TypeScript UI engineering, accessibility, state management, and web performance.',
    coreSkills: ['React & Hooks', 'TypeScript', 'CLS / CWV', 'Accessibility', 'State'],
    recommendedMinutes: 45,
    roundsCount: 4,
    salaryContext: 'Typical fresher practice target',
    aptitudeIds: ['apt-1', 'apt-3', 'apt-4', 'apt-6'],
    technicalIds: ['tech-fe-1', 'tech-fe-2', 'tech-fe-3', 'tech-be-1', 'tech-dsa-1'],
    codingId: 'code-debounce',
    interviewIds: ['int-fe-1'],
    hrIds: ['hr-2'],
  },
  {
    id: 'fullstack-developer',
    title: 'Full-Stack Developer',
    category: 'software',
    categoryLabel: 'Software Engineering',
    level: 'Entry-Level / Fresher',
    summary: 'End-to-end web products combining frontend interfaces, APIs, auth, and PostgreSQL.',
    coreSkills: ['React / Next.js', 'REST APIs', 'PostgreSQL', 'DSA Basics', 'Debugging'],
    recommendedMinutes: 55,
    roundsCount: 5,
    salaryContext: 'Typical fresher practice target',
    aptitudeIds: ['apt-1', 'apt-2', 'apt-5', 'apt-6'],
    technicalIds: ['tech-be-1', 'tech-be-2', 'tech-fe-1', 'tech-fe-2', 'tech-sql-2'],
    codingId: 'code-two-sum',
    interviewIds: ['int-dsa-1'],
    hrIds: ['hr-1'],
  },
  {
    id: 'sde-associate',
    title: 'Associate Software Engineer',
    category: 'software',
    categoryLabel: 'Software Engineering',
    level: 'Entry-Level / Fresher',
    summary: 'Campus placement style track focused on aptitude, DSA, problem solving, and CS fundamentals.',
    coreSkills: ['DSA', 'Algorithms', 'SQL', 'HTTP', 'Problem Solving'],
    recommendedMinutes: 60,
    roundsCount: 5,
    salaryContext: 'Campus placement prep track',
    aptitudeIds: ['apt-1', 'apt-2', 'apt-3', 'apt-4', 'apt-5'],
    technicalIds: ['tech-dsa-1', 'tech-dsa-2', 'tech-be-2', 'tech-sql-1', 'tech-be-1'],
    codingId: 'code-two-sum',
    interviewIds: ['int-dsa-1'],
    hrIds: ['hr-1'],
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI / ML Engineer',
    category: 'data',
    categoryLabel: 'AI & Data',
    level: 'Early Career (0–2 yrs)',
    summary: 'Model evaluation, feature engineering, preventing leakage, and production monitoring.',
    coreSkills: ['Python / ML', 'Evaluation Metrics', 'SQL', 'Drift Monitoring', 'Statistics'],
    recommendedMinutes: 55,
    roundsCount: 4,
    salaryContext: 'Applied AI practice track',
    aptitudeIds: ['apt-2', 'apt-3', 'apt-4', 'apt-6'],
    technicalIds: ['tech-ml-1', 'tech-ml-2', 'tech-dsa-1', 'tech-sql-1', 'tech-be-2'],
    codingId: 'code-ml-pipeline',
    interviewIds: ['int-ml-1'],
    hrIds: ['hr-2'],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'data',
    categoryLabel: 'AI & Data',
    level: 'Entry-Level / Fresher',
    summary: 'SQL querying, cohort reasoning, probability, metric debugging, and stakeholder clarity.',
    coreSkills: ['SQL', 'Window Functions', 'Probability', 'Data Quality', 'Storytelling'],
    recommendedMinutes: 45,
    roundsCount: 4,
    salaryContext: 'Analytics practice track',
    aptitudeIds: ['apt-1', 'apt-2', 'apt-3', 'apt-6'],
    technicalIds: ['tech-sql-1', 'tech-sql-2', 'tech-be-2', 'tech-ml-2', 'tech-dsa-1'],
    codingId: 'code-sql-cohort',
    interviewIds: ['int-data-1'],
    hrIds: ['hr-1'],
  },
  {
    id: 'fpga-vlsi-engineer',
    title: 'VLSI / FPGA Engineer',
    category: 'core',
    categoryLabel: 'Core Electronics',
    level: 'Entry-Level / Fresher',
    summary: 'Digital logic, RTL coding in Verilog, FSM design, static timing analysis, and CDC safety.',
    coreSkills: ['Digital Logic', 'Verilog / RTL', 'FSM Design', 'STA', 'CDC'],
    recommendedMinutes: 55,
    roundsCount: 4,
    salaryContext: 'Semiconductor practice track',
    aptitudeIds: ['apt-2', 'apt-4', 'apt-5', 'apt-6'],
    technicalIds: ['tech-core-1', 'tech-core-2', 'tech-core-3', 'tech-dsa-1', 'tech-be-3'],
    codingId: 'code-fsm-verilog',
    interviewIds: ['int-core-1'],
    hrIds: ['hr-2'],
  },
  {
    id: 'cloud-devops-engineer',
    title: 'Cloud / DevOps Engineer',
    category: 'cloud',
    categoryLabel: 'Cloud & Platform',
    level: 'Early Career (0–2 yrs)',
    summary: 'Container orchestration, reliability, API health checks, database tuning, and incident response.',
    coreSkills: ['Kubernetes', 'CI/CD', 'HTTP & Networking', 'Observability', 'Databases'],
    recommendedMinutes: 50,
    roundsCount: 4,
    salaryContext: 'Platform engineering track',
    aptitudeIds: ['apt-1', 'apt-3', 'apt-5', 'apt-6'],
    technicalIds: ['tech-cloud-1', 'tech-be-1', 'tech-be-3', 'tech-be-2', 'tech-dsa-1'],
    codingId: 'code-api-rate',
    interviewIds: ['int-be-1'],
    hrIds: ['hr-1'],
  },
];

export const COMPANY_GUIDES: CompanyGuide[] = [
  {
    id: 'guide-product-tech',
    name: 'Product Engineering Archetype',
    sector: 'SaaS & Consumer Tech',
    typicalRounds: ['Online Coding Screen', 'DSA & Core Technical', 'System / API Design', 'Hiring Manager / HR'],
    focusAreas: ['Clean problem decomposition', 'Time & space complexity', 'Edge cases & testing'],
    prepTip: 'Narrate trade-offs aloud before coding — interviewers score clarity of reasoning as much as final syntax.',
    suggestedRoleId: 'fullstack-developer',
    disclaimer: 'General industry archetype for practice — not affiliated with any specific employer.',
  },
  {
    id: 'guide-campus-it',
    name: 'Campus IT Services Archetype',
    sector: 'IT Services & Consulting',
    typicalRounds: ['Aptitude & Logical Test', 'Coding Basics', 'Technical Interview', 'HR Discussion'],
    focusAreas: ['Quantitative speed', 'SQL & OOP basics', 'Communication & adaptability'],
    prepTip: 'Practice timed aptitude sets first so you clear screening cutoffs comfortably.',
    suggestedRoleId: 'sde-associate',
    disclaimer: 'General campus placement archetype — Syllabus is independent and not an employer portal.',
  },
  {
    id: 'guide-semiconductor',
    name: 'Semiconductor & RTL Archetype',
    sector: 'VLSI, Embedded & Hardware',
    typicalRounds: ['Digital Electronics Test', 'Verilog / FSM Round', 'Timing & CDC Interview', 'Team Fit'],
    focusAreas: ['Flip-flops & counters', 'Setup/Hold violations', 'Non-blocking assignments'],
    prepTip: 'Draw clear state transition diagrams and mention reset behavior explicitly.',
    suggestedRoleId: 'fpga-vlsi-engineer',
    disclaimer: 'General hardware interview pattern for self-study.',
  },
  {
    id: 'guide-analytics',
    name: 'Data & Analytics Archetype',
    sector: 'FinTech, E-Commerce & Analytics',
    typicalRounds: ['SQL & Probability Test', 'Case Study', 'Metrics Debugging', 'Behavioral Round'],
    focusAreas: ['Window functions', 'KPI diagnosis', 'Structured business communication'],
    prepTip: 'Always verify data quality and tracking before jumping to business root causes.',
    suggestedRoleId: 'data-analyst',
    disclaimer: 'General analytics hiring pattern for educational practice.',
  },
];

export const WALLET_STORAGE_KEY = 'syllabus-hiring-sim-wallet-v1';
export const HISTORY_STORAGE_KEY = 'syllabus-hiring-sim-history-v1';
export const DEFAULT_WELCOME_CREDITS = 3;

export function createInitialWallet(): WalletState {
  return {
    balance: DEFAULT_WELCOME_CREDITS,
    initialized: true,
    transactions: [
      {
        id: 'tx-welcome',
        timestamp: new Date().toISOString(),
        delta: DEFAULT_WELCOME_CREDITS,
        reason: 'Welcome practice grant',
        balanceAfter: DEFAULT_WELCOME_CREDITS,
      },
    ],
  };
}

export function loadWallet(): WalletState {
  if (typeof window === 'undefined') { return createInitialWallet(); }
  try {
    const raw = window.localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialWallet();
      window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as WalletState;
    if (typeof parsed?.balance === 'number' && Array.isArray(parsed.transactions)) {
      return parsed;
    }
  } catch {
    // ignore storage parse failure
  }
  return createInitialWallet();
}

export function saveWallet(wallet: WalletState): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(wallet));
  } catch {
    // ignore quota failure
  }
}

export function loadHistory(): SimulationRecord[] {
  if (typeof window === 'undefined') { return []; }
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) { return []; }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SimulationRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: SimulationRecord[]): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records.slice(0, 30)));
  } catch {
    // ignore quota failure
  }
}

export function evaluateCodingResponse(answer: string, prompt: SimCodingPrompt): {
  score: number;
  matched: string[];
  missing: string[];
  wordCount: number;
  feedback: string;
} {
  const lower = answer.toLowerCase();
  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const matched = prompt.expectedConcepts.filter((c) => lower.includes(c.toLowerCase()));
  const missing = prompt.expectedConcepts.filter((c) => !matched.includes(c));
  if (wordCount < 6) {
    return {
      score: 0,
      matched: [],
      missing,
      wordCount,
      feedback: 'Write a short approach, pseudo-code, or code explaining your solution and edge cases.',
    };
  }
  const conceptRatio = matched.length / Math.max(1, prompt.expectedConcepts.length);
  const lengthScore = Math.min(1, wordCount / 45);
  const score = Math.round(Math.min(100, conceptRatio * 75 + lengthScore * 25));
  const feedback =
    score >= 75
      ? 'Strong structured solution covering core concepts and trade-offs.'
      : score >= 45
        ? 'Solid start — tighten edge cases, complexity analysis, and missing concepts.'
        : 'Needs more technical detail: explicitly describe your data structure, steps, and complexity.';
  return { score, matched, missing, wordCount, feedback };
}

export function computeReadiness(rounds: RoundResult[]): {
  overallScore: number;
  readinessBand: SimulationRecord['readinessBand'];
  coveragePct: number;
} {
  if (!rounds.length) {
    return { overallScore: 0, readinessBand: 'Needs Focused Prep', coveragePct: 0 };
  }
  let weightedSum = 0;
  let totalWeight = 0;
  for (const r of rounds) {
    const w = ROUND_META[r.round].weight;
    weightedSum += r.score * w;
    totalWeight += w;
  }
  const overallScore = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  const coveragePct = Math.round(
    (rounds.reduce((s, r) => s + (r.total > 0 ? r.attempted / r.total : 1), 0) / rounds.length) * 100
  );
  const readinessBand: SimulationRecord['readinessBand'] =
    overallScore >= 75 ? 'Strong Practice Signal' : overallScore >= 50 ? 'Developing' : 'Needs Focused Prep';
  return { overallScore, readinessBand, coveragePct };
}
