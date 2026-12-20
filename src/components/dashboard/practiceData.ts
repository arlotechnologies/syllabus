export type MCQ = { q: string; options: string[]; answer: number; why: string };
export type InterviewQ = { q: string; keywords: string[] };
export type PracticeRole = {
  id: string;
  title: string;
  blurb: string;
  companies: string[];
  skills: string[];
  test: MCQ[];
  interview: InterviewQ[];
};

export const PRACTICE_ROLES: PracticeRole[] = [
  {
    id: 'backend',
    title: 'Backend Developer',
    blurb: 'Designs APIs, databases and the services behind products.',
    companies: ['Razorpay', 'Swiggy', 'Oracle'],
    skills: ['REST', 'SQL', 'Spring Boot', 'Caching'],
    test: [
      { q: 'Which HTTP status code means a resource was created successfully?', options: ['200', '201', '204', '302'], answer: 1, why: '201 Created is returned when a new resource has been created.' },
      { q: 'Which SQL clause filters rows after GROUP BY has been applied?', options: ['WHERE', 'ORDER BY', 'HAVING', 'LIMIT'], answer: 2, why: 'HAVING filters groups; WHERE filters rows before grouping.' },
      { q: 'Which HTTP method is defined as idempotent for replacing a resource?', options: ['POST', 'PUT', 'PATCH only', 'CONNECT'], answer: 1, why: 'Repeating the same PUT leaves the resource in the same state.' },
      { q: 'What does a database index mainly speed up?', options: ['Inserts', 'Lookups on the indexed column', 'Table deletion', 'Backups'], answer: 1, why: 'Indexes speed up reads on the indexed columns, at some cost to writes.' },
      { q: 'In Spring Boot, which annotation marks a class that serves JSON over HTTP?', options: ['@Service', '@Repository', '@RestController', '@Entity'], answer: 2, why: '@RestController combines @Controller and @ResponseBody.' },
    ],
    interview: [
      { q: 'How would you design a rate limiter for a public API?', keywords: ['token bucket', 'sliding window', 'redis', 'limit', '429'] },
      { q: 'What is database indexing and what are its trade-offs?', keywords: ['index', 'read', 'write', 'b-tree', 'storage'] },
      { q: 'Explain how JWT authentication works.', keywords: ['token', 'signature', 'expire', 'header', 'stateless'] },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend Developer',
    blurb: 'Builds fast, accessible interfaces that people enjoy using.',
    companies: ['Atlassian', 'Meesho', 'Zomato'],
    skills: ['React', 'CSS', 'Performance', 'Accessibility'],
    test: [
      { q: 'Which React hook is used for side effects such as fetching data?', options: ['useMemo', 'useEffect', 'useRef', 'useId'], answer: 1, why: 'useEffect runs side effects after render.' },
      { q: 'Which CSS declaration turns an element into a flex container?', options: ['display: flex', 'position: flex', 'flex: container', 'layout: flex'], answer: 0, why: 'display: flex creates a flex formatting context for children.' },
      { q: 'What does === do in JavaScript?', options: ['Loose equality with coercion', 'Strict equality without coercion', 'Assignment', 'Type check only'], answer: 1, why: '=== compares value and type without type coercion.' },
      { q: 'Which practice best prevents cross-site scripting (XSS)?', options: ['Longer passwords', 'Escaping or sanitising untrusted output', 'Using HTTP', 'Disabling CSS'], answer: 1, why: 'Untrusted data must be escaped or sanitised before it reaches the DOM.' },
      { q: 'Which array method returns a new array with each item transformed?', options: ['forEach', 'filter', 'map', 'reduce'], answer: 2, why: 'map returns a new array of the callback results.' },
    ],
    interview: [
      { q: 'How does React decide what to update in the DOM?', keywords: ['virtual dom', 'diff', 'key', 'render', 'reconcil'] },
      { q: 'How would you improve the load performance of a slow page?', keywords: ['lazy', 'bundle', 'cache', 'image', 'core web vitals'] },
      { q: 'What commonly causes memory leaks in a single-page app?', keywords: ['listener', 'cleanup', 'closure', 'timer', 'unsubscribe'] },
    ],
  },
  {
    id: 'ai',
    title: 'AI / ML Engineer',
    blurb: 'Builds and ships machine-learning models and AI features.',
    companies: ['Nvidia', 'Microsoft', 'Perplexity'],
    skills: ['Python', 'ML basics', 'RAG', 'Evaluation'],
    test: [
      { q: 'What does overfitting mean?', options: ['Model is too small', 'Great on training data, poor on unseen data', 'Training is too fast', 'Data has too few rows'], answer: 1, why: 'An overfit model memorises training data and generalises poorly.' },
      { q: 'Which metric is more informative than accuracy for heavily imbalanced classes?', options: ['F1 score', 'Epoch count', 'Batch size', 'Learning rate'], answer: 0, why: 'F1 balances precision and recall, which accuracy can hide.' },
      { q: 'What does RAG stand for?', options: ['Rapid Auto Generation', 'Retrieval-Augmented Generation', 'Random Attention Graph', 'Recurrent Activation Gate'], answer: 1, why: 'RAG retrieves relevant documents and feeds them to the model as context.' },
      { q: 'What is the goal of gradient descent?', options: ['Add more data', 'Minimise a loss by updating parameters', 'Compress the model', 'Shuffle the dataset'], answer: 1, why: 'It iteratively moves parameters in the direction that lowers the loss.' },
      { q: 'Why keep a separate validation set?', options: ['To train faster', 'To estimate generalisation and tune choices', 'To reduce storage', 'To label data'], answer: 1, why: 'Validation data shows how the model behaves on data it was not trained on.' },
    ],
    interview: [
      { q: 'Explain the bias-variance trade-off.', keywords: ['overfit', 'underfit', 'regulariz', 'validation', 'complexity'] },
      { q: 'How would you evaluate an LLM-powered feature before launch?', keywords: ['dataset', 'metric', 'hallucination', 'human', 'regression'] },
      { q: 'Walk through the steps of a basic RAG pipeline.', keywords: ['chunk', 'embed', 'vector', 'retriev', 'prompt'] },
    ],
  },
  {
    id: 'sde',
    title: 'Associate Software Engineer',
    blurb: 'Develops and maintains applications using core engineering practice.',
    companies: ['Google', 'Oracle', 'Infosys'],
    skills: ['DSA', 'OOP', 'Problem solving', 'Git'],
    test: [
      { q: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1, why: 'Each step halves the search space.' },
      { q: 'Which data structure follows first-in, first-out order?', options: ['Stack', 'Queue', 'Tree', 'Heap'], answer: 1, why: 'A queue removes the oldest item first.' },
      { q: 'What is the average-case lookup time in a hash map?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'], answer: 2, why: 'With a good hash function, lookups are constant time on average.' },
      { q: 'Which sorting algorithm guarantees O(n log n) in the worst case?', options: ['Quick sort', 'Bubble sort', 'Merge sort', 'Insertion sort'], answer: 2, why: 'Merge sort always splits and merges in O(n log n).' },
      { q: 'Which structure does breadth-first search use?', options: ['Stack', 'Queue', 'Heap', 'Set only'], answer: 1, why: 'BFS visits nodes level by level using a queue.' },
    ],
    interview: [
      { q: 'Describe how a hash map works internally.', keywords: ['hash', 'bucket', 'collision', 'resize', 'o(1)'] },
      { q: 'Tell me about the hardest bug you fixed (use the STAR format).', keywords: ['situation', 'task', 'action', 'result', 'learn'] },
      { q: 'How would you design a URL shortener?', keywords: ['hash', 'database', 'cache', 'redirect', 'scale'] },
    ],
  },
];

export type BankQ = { q: string; a: string };
export const QUESTION_BANK: Record<string, BankQ[]> = {
  'DBMS / SQL': [
    { q: 'What is the difference between WHERE and HAVING?', a: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.' },
    { q: 'What is normalisation?', a: 'Organising tables to reduce redundancy and update anomalies, for example 1NF to 3NF.' },
    { q: 'What does ACID stand for?', a: 'Atomicity, Consistency, Isolation, Durability: the guarantees of a reliable transaction.' },
    { q: 'INNER JOIN vs LEFT JOIN?', a: 'INNER returns only matching rows; LEFT returns all left rows with nulls where there is no match.' },
  ],
  'Operating Systems': [
    { q: 'Process vs thread?', a: 'A process has its own memory space; threads share the memory of their process.' },
    { q: 'What is a deadlock?', a: 'Processes wait on each other forever. It needs mutual exclusion, hold and wait, no pre-emption and circular wait.' },
    { q: 'What is virtual memory?', a: 'An abstraction that lets programs use more memory than is physically available by paging to disk.' },
  ],
  OOPs: [
    { q: 'Name the four pillars of OOP.', a: 'Encapsulation, abstraction, inheritance and polymorphism.' },
    { q: 'Overloading vs overriding?', a: 'Overloading: same name, different parameters at compile time. Overriding: a subclass replaces a parent method at run time.' },
    { q: 'What is an interface?', a: 'A contract of methods that implementing classes must provide, without implementation details.' },
  ],
  'Computer Networks': [
    { q: 'What happens when you type a URL and press enter?', a: 'DNS lookup, TCP (and TLS) handshake, HTTP request, server response, then the browser renders the page.' },
    { q: 'TCP vs UDP?', a: 'TCP is reliable and ordered with a connection; UDP is connectionless and faster with no delivery guarantee.' },
    { q: 'What is the role of DNS?', a: 'It translates domain names into IP addresses.' },
  ],
  JavaScript: [
    { q: 'What is a closure?', a: 'A function that keeps access to variables from its outer scope after that scope has returned.' },
    { q: 'var, let and const?', a: 'var is function-scoped; let and const are block-scoped, and const cannot be reassigned.' },
    { q: 'What is the event loop?', a: 'It moves queued callbacks onto the call stack when the stack is empty, enabling async behaviour.' },
    { q: 'Promise vs async/await?', a: 'async/await is syntax over promises that lets asynchronous code read like synchronous code.' },
  ],
  'React.js': [
    { q: 'Why do list items need keys?', a: 'Keys let React identify which items changed, were added or removed, so it updates efficiently.' },
    { q: 'useState vs useRef?', a: 'useState triggers a re-render when it changes; useRef holds a mutable value without re-rendering.' },
    { q: 'What is lifting state up?', a: 'Moving shared state to the closest common parent so siblings can use it.' },
  ],
  'Spring Boot': [
    { q: 'What does @SpringBootApplication do?', a: 'It combines @Configuration, @EnableAutoConfiguration and @ComponentScan.' },
    { q: 'What is dependency injection?', a: 'The framework supplies a class with its dependencies instead of the class creating them.' },
    { q: 'What is a Spring Data repository?', a: 'An interface that provides CRUD and query methods without writing the implementation.' },
  ],
  'Git & GitHub': [
    { q: 'merge vs rebase?', a: 'Merge keeps history with a merge commit; rebase replays commits on top of another branch for a linear history.' },
    { q: 'What does git stash do?', a: 'It saves uncommitted changes temporarily so you can switch context.' },
    { q: 'How do you undo the last commit but keep the changes?', a: 'git reset --soft HEAD~1.' },
  ],
};

export type Challenge = { title: string; prompt: string; starter: string; fn: string; tests: { args: unknown[]; expect: unknown }[] };
export const DAILY: Challenge = {
  title: 'Longest common subsequence',
  prompt: 'Write lcs(a, b) that returns the length of the longest common subsequence of two strings. A subsequence keeps the order of characters but may skip some.',
  starter: 'function lcs(a, b) {\n  // your code here\n  return 0;\n}\n',
  fn: 'lcs',
  tests: [
    { args: ['abcde', 'ace'], expect: 3 },
    { args: ['abc', 'abc'], expect: 3 },
    { args: ['abc', 'def'], expect: 0 },
    { args: ['', 'a'], expect: 0 },
    { args: ['AGGTAB', 'GXTXAYB'], expect: 4 },
  ],
};
