/**
 * Company-style practice sets. These are ORIGINAL questions written in the style and topic mix these companies
 * are known to test (algorithms, systems, product thinking). They are not real questions from those companies.
 * Admins can add more by tagging a multiple-choice question with a company name on the Question Bank page.
 */
export type CompanyQ = { q: string; options: string[]; answer: number; why: string };
export type CompanySet = { id: string; company: string; blurb: string; color: string; test: CompanyQ[] };

export const COMPANY_SETS: CompanySet[] = [
  {
    id: 'google-style', company: 'Google-style', color: '#4285F4', blurb: 'Algorithms, complexity and scale reasoning.',
    test: [
      { q: 'You need the k largest values from a stream of n numbers using the least memory. Which structure fits best?', options: ['A sorted array of all n values', 'A min-heap of size k', 'A hash set', 'A stack'], answer: 1, why: 'A min-heap of size k keeps the k largest seen so far in O(n log k) time and O(k) space.' },
      { q: 'What is the time complexity of binary search on a sorted array of n items?', options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(1)'], answer: 2, why: 'Each step halves the search range.' },
      { q: 'Which technique finds the shortest path between two nodes in an unweighted graph?', options: ['Depth-first search', 'Breadth-first search', 'Topological sort', 'Kruskal'], answer: 1, why: 'BFS explores in order of distance, so the first time it reaches the target is the shortest path.' },
      { q: 'A cache must evict the least recently used entry in O(1). Which pair of structures does that?', options: ['Array and stack', 'Hash map and doubly linked list', 'Two queues', 'Binary tree only'], answer: 1, why: 'The map gives O(1) lookup, the linked list gives O(1) move-to-front and eviction.' },
      { q: 'Detecting a cycle in a linked list with O(1) extra space uses which method?', options: ['Hash set of nodes', 'Recursion', 'Slow and fast pointers', 'Sorting the nodes'], answer: 2, why: "Floyd's tortoise and hare meet inside a cycle if one exists." },
    ],
  },
  {
    id: 'amazon-style', company: 'Amazon-style', color: '#FF9900', blurb: 'Data structures, ownership and design trade-offs.',
    test: [
      { q: 'Two services must update the same order exactly once even if a request is retried. What property do you add?', options: ['Idempotency keys', 'Bigger timeouts', 'Sticky sessions', 'More replicas'], answer: 0, why: 'An idempotency key lets the server detect and ignore duplicate retries.' },
      { q: 'Which is the best fit for a leaderboard that needs fast rank lookups and updates?', options: ['Sorted set', 'Plain list', 'Unindexed table', 'Queue'], answer: 0, why: 'A sorted set (skip list or balanced tree) gives O(log n) update and rank.' },
      { q: 'What does eventual consistency mean?', options: ['Writes are lost sometimes', 'Replicas converge to the same value if writes stop', 'Reads always see the latest write', 'Only one replica exists'], answer: 1, why: 'Replicas may differ briefly but converge when no new writes arrive.' },
      { q: 'Merging k sorted lists of total n items is best done with:', options: ['Concatenate then bubble sort', 'A min-heap of the list heads', 'Binary search', 'A stack'], answer: 1, why: 'A heap of k heads gives O(n log k).' },
      { q: 'A queue consumer keeps failing on one bad message and blocks the rest. What is the usual remedy?', options: ['Delete the queue', 'Dead-letter queue after N retries', 'Increase message size', 'Disable retries'], answer: 1, why: 'Moving poison messages to a dead-letter queue unblocks the rest and keeps the failures for review.' },
    ],
  },
  {
    id: 'microsoft-style', company: 'Microsoft-style', color: '#00A4EF', blurb: 'Core CS, OOP and problem solving.',
    test: [
      { q: 'Which principle says a class should have one reason to change?', options: ['Open/closed', 'Single responsibility', 'Liskov substitution', 'Dependency inversion'], answer: 1, why: 'Single responsibility: one class, one reason to change.' },
      { q: 'Reversing a singly linked list in place takes:', options: ['O(n) time, O(1) space', 'O(n^2) time', 'O(log n) time', 'O(n) space always'], answer: 0, why: 'Walk once, flipping each next pointer, keeping three pointers.' },
      { q: 'Which scheduling policy can starve long processes?', options: ['Round robin', 'Shortest job first', 'FIFO', 'Multilevel feedback with ageing'], answer: 1, why: 'Shortest job first keeps favouring short jobs; long ones may wait forever.' },
      { q: 'What does a deadlock require?', options: ['Only two threads', 'Circular wait among resource holders', 'A single lock', 'No locks at all'], answer: 1, why: 'Circular wait, with mutual exclusion, hold-and-wait and no pre-emption, causes deadlock.' },
      { q: 'In SQL, which join keeps every row of the left table?', options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF JOIN only'], answer: 1, why: 'LEFT JOIN keeps all left rows and fills missing matches with NULL.' },
    ],
  },
];
