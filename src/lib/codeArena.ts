export type ArenaLang = 'javascript' | 'python' | 'cpp' | 'java' | 'c';
export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export interface CurriculumBlock {
  startDay: number;
  endDay: number;
  topic: string;
  count: number;
  primaryDifficulty: ChallengeDifficulty;
}

export interface SampleTestCase {
  id: string;
  args: unknown[];
  expected: unknown;
  displayInput: string;
  displayOutput: string;
  explanation?: string;
}

export interface CodingChallengeProblem {
  id: string;
  daySlot: number;
  slug: string;
  title: string;
  difficulty: ChallengeDifficulty;
  topic: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  functionName: string;
  timeComplexity: string;
  spaceComplexity: string;
  hints: string[];
  editorial: string;
  totalConfiguredTests: number;
  sampleTests: SampleTestCase[];
  starterCode: Record<ArenaLang, string>;
  externalRef?: { platform: string; url: string; label: string };
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  language: ArenaLang;
  verdict: 'Accepted (Practice)' | 'Wrong Answer' | 'Runtime Error';
  passed: number;
  total: number;
  runtimeMs: number;
  submittedAt: string;
  isDaily: boolean;
  dateKey: string;
}

export interface CodeArenaProgress {
  solvedProblemIds: string[];
  solvedDates: string[]; // YYYY-MM-DD in IST
  streak: number;
  longestStreak: number;
  submissions: SubmissionRecord[];
  drafts: Record<string, string>; // key: `${problemId}:${lang}`
}

export const SUPPORTED_LANGUAGES: { id: ArenaLang; label: string; runtimeNote: string }[] = [
  { id: 'javascript', label: 'JavaScript', runtimeNote: 'Instant browser practice runner + Node.js target' },
  { id: 'python', label: 'Python 3', runtimeNote: 'Server judge target (Judge0/Piston)' },
  { id: 'cpp', label: 'C++ 20', runtimeNote: 'Server judge target (GCC)' },
  { id: 'java', label: 'Java 17', runtimeNote: 'Server judge target (OpenJDK)' },
  { id: 'c', label: 'C 11', runtimeNote: 'Server judge target (GCC)' },
];

export const PRIZE_STRUCTURE = {
  perWinnerInr: 100,
  winnersCount: 3,
  dailyTotalInr: 300,
  annualBudgetInr: 109500,
};

export const CURRICULUM_365: CurriculumBlock[] = [
  { startDay: 1, endDay: 15, topic: 'Advanced Arrays', count: 15, primaryDifficulty: 'Easy' },
  { startDay: 16, endDay: 30, topic: 'Strings & Pattern Matching', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 31, endDay: 45, topic: 'Hash Maps & Hashing', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 46, endDay: 60, topic: 'Two Pointers & Sliding Window', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 61, endDay: 75, topic: 'Searching & Sorting', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 76, endDay: 90, topic: 'Linked Lists', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 91, endDay: 105, topic: 'Stacks & Queues', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 106, endDay: 120, topic: 'Recursion & Backtracking', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 121, endDay: 135, topic: 'Binary Trees', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 136, endDay: 150, topic: 'Binary Search Trees', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 151, endDay: 165, topic: 'Heaps & Priority Queues', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 166, endDay: 180, topic: 'Greedy Algorithms', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 181, endDay: 200, topic: 'Dynamic Programming Fundamentals', count: 20, primaryDifficulty: 'Medium' },
  { startDay: 201, endDay: 220, topic: 'Advanced Dynamic Programming', count: 20, primaryDifficulty: 'Hard' },
  { startDay: 221, endDay: 240, topic: 'Graph Algorithms', count: 20, primaryDifficulty: 'Hard' },
  { startDay: 241, endDay: 255, topic: 'Advanced Graph Algorithms', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 256, endDay: 270, topic: 'Tries & String Algorithms', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 271, endDay: 285, topic: 'Bit Manipulation', count: 15, primaryDifficulty: 'Medium' },
  { startDay: 286, endDay: 300, topic: 'Mathematical Algorithms', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 301, endDay: 315, topic: 'Segment & Fenwick Trees', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 316, endDay: 330, topic: 'Advanced Data Structures', count: 15, primaryDifficulty: 'Hard' },
  { startDay: 331, endDay: 345, topic: 'Competitive Programming Problems', count: 15, primaryDifficulty: 'Expert' },
  { startDay: 346, endDay: 355, topic: 'Advanced Optimization Challenges', count: 10, primaryDifficulty: 'Expert' },
  { startDay: 356, endDay: 365, topic: 'Grandmaster Coding Challenges', count: 10, primaryDifficulty: 'Expert' },
];

export const DIFFICULTY_DISTRIBUTION = [
  { label: 'Easy', count: 35, purpose: 'Strengthen fundamentals' },
  { label: 'Medium', count: 150, purpose: 'Interview-level problem solving' },
  { label: 'Hard', count: 140, purpose: 'Advanced algorithmic thinking' },
  { label: 'Expert', count: 40, purpose: 'Competitive programming mastery' },
];

export const NATIVE_CHALLENGES: CodingChallengeProblem[] = [
  {
    id: 'ca-two-sum',
    daySlot: 1,
    slug: 'target-pair-indices',
    title: 'Target Pair Indices',
    difficulty: 'Easy',
    topic: 'Hash Maps & Hashing',
    statement: 'Given an integer array `nums` and an integer `target`, return the indices `[i, j]` (with `i < j`) of the two elements that add up to `target`. Assume each input has exactly one valid pair.',
    inputFormat: 'nums: number[], target: number',
    outputFormat: 'number[] containing two indices [i, j]',
    constraints: ['2 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'Do not reuse the same index twice.'],
    functionName: 'solve',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: [
      'Checking every pair takes O(n²). Can you remember numbers you have already seen?',
      'Store each visited value mapped to its index in a Hash Map and check for `target - nums[i]`.',
    ],
    editorial: 'Scan the array once while maintaining a Map from value to index. At index `i`, compute `need = target - nums[i]`. If `need` is already in the map, return `[map.get(need), i]`. Otherwise store `nums[i] -> i`.',
    totalConfiguredTests: 15,
    sampleTests: [
      { id: 't1', args: [[2, 7, 11, 15], 9], expected: [0, 1], displayInput: 'nums = [2,7,11,15], target = 9', displayOutput: '[0,1]' },
      { id: 't2', args: [[3, 2, 4], 6], expected: [1, 2], displayInput: 'nums = [3,2,4], target = 6', displayOutput: '[1,2]' },
      { id: 't3', args: [[-3, 4, 3, 90], 0], expected: [0, 2], displayInput: 'nums = [-3,4,3,90], target = 0', displayOutput: '[0,2]' },
    ],
    starterCode: {
      javascript: `function solve(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def solve(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n    return []`,
      cpp: `vector<int> solve(vector<int>& nums, int target) {\n    unordered_map<int,int> seen;\n    for (int i = 0; i < (int)nums.size(); i++) {\n        int need = target - nums[i];\n        if (seen.count(need)) return {seen[need], i};\n        seen[nums[i]] = i;\n    }\n    return {};\n}`,
      java: `int[] solve(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int need = target - nums[i];\n        if (seen.containsKey(need)) return new int[]{seen.get(need), i};\n        seen.put(nums[i], i);\n    }\n    return new int[]{};\n}`,
      c: `// Implement with open-addressed hash table or sorted pairs in C\nvoid solve(int* nums, int n, int target, int* out) { }`,
    },
    externalRef: { platform: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/', label: 'Hashing Tutorials' },
  },
  {
    id: 'ca-max-subarray',
    daySlot: 12,
    slug: 'maximum-contiguous-sum',
    title: 'Maximum Contiguous Sum',
    difficulty: 'Medium',
    topic: 'Advanced Arrays',
    statement: 'Given an integer array `nums` (which may contain negative values), find the contiguous non-empty subarray with the largest possible sum and return that sum.',
    inputFormat: 'nums: number[]',
    outputFormat: 'number (maximum subarray sum)',
    constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    functionName: 'solve',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    hints: [
      'At each element, decide whether extending the previous subarray or starting fresh gives a bigger sum.',
      'This is Kadane’s Algorithm: track `cur = max(x, cur + x)` and `best = max(best, cur)`.',
    ],
    editorial: 'Initialize both `cur` and `best` to `nums[0]`. For each subsequent element `x`, set `cur = Math.max(x, cur + x)` and `best = Math.max(best, cur)`. Works cleanly even when all values are negative.',
    totalConfiguredTests: 20,
    sampleTests: [
      { id: 't1', args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, displayInput: '[-2,1,-3,4,-1,2,1,-5,4]', displayOutput: '6', explanation: 'Subarray [4,-1,2,1] sums to 6.' },
      { id: 't2', args: [[1]], expected: 1, displayInput: '[1]', displayOutput: '1' },
      { id: 't3', args: [[-5, -2, -8]], expected: -2, displayInput: '[-5,-2,-8]', displayOutput: '-2' },
    ],
    starterCode: {
      javascript: `function solve(nums) {\n  // Return the maximum sum of any contiguous subarray\n  let cur = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}`,
      python: `def solve(nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best`,
      cpp: `int solve(vector<int>& nums) {\n    int cur = nums[0], best = nums[0];\n    for (size_t i = 1; i < nums.size(); i++) {\n        cur = max(nums[i], cur + nums[i]);\n        best = max(best, cur);\n    }\n    return best;\n}`,
      java: `int solve(int[] nums) {\n    int cur = nums[0], best = nums[0];\n    for (int i = 1; i < nums.length; i++) {\n        cur = Math.max(nums[i], cur + nums[i]);\n        best = Math.max(best, cur);\n    }\n    return best;\n}`,
      c: `int solve(int* nums, int n) {\n    int cur = nums[0], best = nums[0];\n    for (int i = 1; i < n; i++) {\n        cur = nums[i] > cur + nums[i] ? nums[i] : cur + nums[i];\n        if (cur > best) best = cur;\n    }\n    return best;\n}`,
    },
    externalRef: { platform: 'CSES', url: 'https://cses.fi/problemset/', label: 'CSES Problem Set' },
  },
  {
    id: 'ca-valid-parens',
    daySlot: 94,
    slug: 'balanced-bracket-validator',
    title: 'Balanced Bracket Validator',
    difficulty: 'Easy',
    topic: 'Stacks & Queues',
    statement: 'Given a string `s` containing only `(`, `)`, `{`, `}`, `[` and `]`, return `true` if every opening bracket is closed by the same type in the correct nested order, otherwise `false`.',
    inputFormat: 's: string',
    outputFormat: 'boolean',
    constraints: ['0 <= s.length <= 10^5'],
    functionName: 'solve',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    hints: ['Use a stack to remember the most recent unmatched opening bracket.'],
    editorial: 'Push opening brackets onto a stack. When reading a closing bracket, pop the top element and verify it matches. At the end, the stack must be empty.',
    totalConfiguredTests: 15,
    sampleTests: [
      { id: 't1', args: ['({[]})'], expected: true, displayInput: '"({[]})"', displayOutput: 'true' },
      { id: 't2', args: ['([)]'], expected: false, displayInput: '"([)]"', displayOutput: 'false' },
      { id: 't3', args: [''], expected: true, displayInput: '""', displayOutput: 'true' },
    ],
    starterCode: {
      javascript: `function solve(s) {\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  const stack = [];\n  for (const ch of s) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}`,
      python: `def solve(s):\n    pairs = {')': '(', '}': '{', ']': '['}\n    stack = []\n    for ch in s:\n        if ch in pairs:\n            if not stack or stack.pop() != pairs[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack`,
      cpp: `bool solve(string s) {\n    stack<char> st;\n    for (char c : s) {\n        if (c == '(' || c == '[' || c == '{') st.push(c);\n        else {\n            if (st.empty()) return false;\n            char t = st.top(); st.pop();\n            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) return false;\n        }\n    }\n    return st.empty();\n}`,
      java: `boolean solve(String s) {\n    Deque<Character> st = new ArrayDeque<>();\n    for (char c : s.toCharArray()) {\n        if (c == '(' || c == '[' || c == '{') st.push(c);\n        else {\n            if (st.isEmpty()) return false;\n            char t = st.pop();\n            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{')) return false;\n        }\n    }\n    return st.isEmpty();\n}`,
      c: `// Push opening brackets onto a char array stack`,
    },
    externalRef: { platform: 'HackerRank', url: 'https://www.hackerrank.com/domains/data-structures', label: 'Stacks Practice' },
  },
  {
    id: 'ca-lcs',
    daySlot: 186,
    slug: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    topic: 'Dynamic Programming Fundamentals',
    statement: 'Given two strings `a` and `b`, return the length of their longest common subsequence (a sequence derived by deleting zero or more characters without changing relative order).',
    inputFormat: 'a: string, b: string',
    outputFormat: 'number (length of LCS)',
    constraints: ['1 <= a.length, b.length <= 1000', 'Strings contain lowercase ASCII letters.'],
    functionName: 'solve',
    timeComplexity: 'O(m * n)',
    spaceComplexity: 'O(min(m, n))',
    hints: [
      'Define `dp[i][j]` as the LCS length of prefixes `a[0..i-1]` and `b[0..j-1]`.',
      'If `a[i-1] === b[j-1]`, add 1 to `dp[i-1][j-1]`; otherwise take `max(dp[i-1][j], dp[i][j-1])`.',
    ],
    editorial: 'Bottom-up 2D DP solves LCS cleanly in O(m*n) time. You can optimize space to a single 1D row of length `min(m, n) + 1`.',
    totalConfiguredTests: 24,
    sampleTests: [
      { id: 't1', args: ['abcde', 'ace'], expected: 3, displayInput: 'a="abcde", b="ace"', displayOutput: '3', explanation: '"ace" has length 3.' },
      { id: 't2', args: ['abc', 'abc'], expected: 3, displayInput: 'a="abc", b="abc"', displayOutput: '3' },
      { id: 't3', args: ['abc', 'def'], expected: 0, displayInput: 'a="abc", b="def"', displayOutput: '0' },
    ],
    starterCode: {
      javascript: `function solve(a, b) {\n  const m = a.length, n = b.length;\n  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));\n  for (let i = 1; i <= m; i++) {\n    for (let j = 1; j <= n; j++) {\n      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;\n      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);\n    }\n  }\n  return dp[m][n];\n}`,
      python: `def solve(a, b):\n    m, n = len(a), len(b)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    return dp[m][n]`,
      cpp: `int solve(string a, string b) {\n    int m = a.size(), n = b.size();\n    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            dp[i][j] = (a[i-1] == b[j-1]) ? dp[i-1][j-1] + 1 : max(dp[i-1][j], dp[i][j-1]);\n    return dp[m][n];\n}`,
      java: `int solve(String a, String b) {\n    int m = a.length(), n = b.length();\n    int[][] dp = new int[m + 1][n + 1];\n    for (int i = 1; i <= m; i++)\n        for (int j = 1; j <= n; j++)\n            dp[i][j] = a.charAt(i-1) == b.charAt(j-1) ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);\n    return dp[m][n];\n}`,
      c: `// Allocate (m+1)x(n+1) DP table`,
    },
    externalRef: { platform: 'GeeksforGeeks', url: 'https://www.geeksforgeeks.org/longest-common-subsequence-dp-4/', label: 'LCS Reference' },
  },
  {
    id: 'ca-longest-unique',
    daySlot: 49,
    slug: 'longest-unique-substring',
    title: 'Longest Substring Without Repeats',
    difficulty: 'Medium',
    topic: 'Two Pointers & Sliding Window',
    statement: 'Given a string `s`, return the length of the longest contiguous substring containing no duplicate characters.',
    inputFormat: 's: string',
    outputFormat: 'number',
    constraints: ['0 <= s.length <= 10^5'],
    functionName: 'solve',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    hints: ['Maintain a sliding window `[left, right]` and track the last seen index of each character.'],
    editorial: 'Advance `right` across the string. If `s[right]` was seen at index `>= left`, jump `left` directly to `lastSeen + 1`. Update `best = max(best, right - left + 1)`.',
    totalConfiguredTests: 22,
    sampleTests: [
      { id: 't1', args: ['abcabcbb'], expected: 3, displayInput: '"abcabcbb"', displayOutput: '3' },
      { id: 't2', args: ['bbbbb'], expected: 1, displayInput: '"bbbbb"', displayOutput: '1' },
      { id: 't3', args: ['pwwkew'], expected: 3, displayInput: '"pwwkew"', displayOutput: '3' },
    ],
    starterCode: {
      javascript: `function solve(s) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < s.length; right++) {\n    if (last.has(s[right]) && last.get(s[right]) >= left) {\n      left = last.get(s[right]) + 1;\n    }\n    last.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}`,
      python: `def solve(s):\n    last = {}\n    left = best = 0\n    for r, ch in enumerate(s):\n        if ch in last and last[ch] >= left:\n            left = last[ch] + 1\n        last[ch] = r\n        best = max(best, r - left + 1)\n    return best`,
      cpp: `int solve(string s) {\n    unordered_map<char,int> last;\n    int l = 0, best = 0;\n    for (int r = 0; r < (int)s.size(); r++) {\n        if (last.count(s[r]) && last[s[r]] >= l) l = last[s[r]] + 1;\n        last[s[r]] = r;\n        best = max(best, r - l + 1);\n    }\n    return best;\n}`,
      java: `int solve(String s) {\n    Map<Character,Integer> last = new HashMap<>();\n    int l = 0, best = 0;\n    for (int r = 0; r < s.length(); r++) {\n        char c = s.charAt(r);\n        if (last.containsKey(c) && last.get(c) >= l) l = last.get(c) + 1;\n        last.put(c, r);\n        best = Math.max(best, r - l + 1);\n    }\n    return best;\n}`,
      c: `// Track last[256] initialized to -1`,
    },
    externalRef: { platform: 'Codeforces', url: 'https://codeforces.com/problemset', label: 'Two Pointers Practice' },
  },
  {
    id: 'ca-binary-search-rotated',
    daySlot: 67,
    slug: 'search-rotated-sorted-array',
    title: 'Search in Rotated Array',
    difficulty: 'Hard',
    topic: 'Searching & Sorting',
    statement: 'Given a sorted array of distinct integers `nums` rotated at an unknown pivot, return the index of `target` in `O(log n)` time, or `-1` if absent.',
    inputFormat: 'nums: number[], target: number',
    outputFormat: 'number (index or -1)',
    constraints: ['1 <= nums.length <= 10^5', 'All values are distinct.'],
    functionName: 'solve',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    hints: ['At every midpoint, at least ONE half (`[lo..mid]` or `[mid..hi]`) is guaranteed to be sorted.'],
    editorial: 'Binary search as usual. Check whether the left half is sorted (`nums[lo] <= nums[mid]`). If `target` lies inside the sorted half, narrow to it; otherwise search the opposite half.',
    totalConfiguredTests: 28,
    sampleTests: [
      { id: 't1', args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4, displayInput: 'nums=[4,5,6,7,0,1,2], target=0', displayOutput: '4' },
      { id: 't2', args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1, displayInput: 'nums=[4,5,6,7,0,1,2], target=3', displayOutput: '-1' },
      { id: 't3', args: [[1], 1], expected: 0, displayInput: 'nums=[1], target=1', displayOutput: '0' },
    ],
    starterCode: {
      javascript: `function solve(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[lo] <= nums[mid]) {\n      if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n      else lo = mid + 1;\n    } else {\n      if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n      else hi = mid - 1;\n    }\n  }\n  return -1;\n}`,
      python: `def solve(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target: return mid\n        if nums[lo] <= nums[mid]:\n            if nums[lo] <= target < nums[mid]: hi = mid - 1\n            else: lo = mid + 1\n        else:\n            if nums[mid] < target <= nums[hi]: lo = mid + 1\n            else: hi = mid - 1\n    return -1`,
      cpp: `int solve(vector<int>& nums, int target) {\n    int lo = 0, hi = (int)nums.size() - 1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[lo] <= nums[mid]) {\n            if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n            else lo = mid + 1;\n        } else {\n            if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n            else hi = mid - 1;\n        }\n    }\n    return -1;\n}`,
      java: `int solve(int[] nums, int target) {\n    int lo = 0, hi = nums.length - 1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (nums[mid] == target) return mid;\n        if (nums[lo] <= nums[mid]) {\n            if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;\n            else lo = mid + 1;\n        } else {\n            if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;\n            else hi = mid - 1;\n        }\n    }\n    return -1;\n}`,
      c: `int solve(int* nums, int n, int target) { return -1; }`,
    },
  },
];

export const CODING_ACHIEVEMENTS = [
  { id: 'first-commit', title: 'First Commit', requirement: 'Solve your first challenge', target: 1, metric: 'solved' as const },
  { id: 'streak-7', title: 'Weekly Warrior', requirement: '7 consecutive daily solves', target: 7, metric: 'streak' as const },
  { id: 'explorer-25', title: 'Algorithm Explorer', requirement: 'Solve 25 unique challenges', target: 25, metric: 'solved' as const },
  { id: 'streak-30', title: 'Monthly Master', requirement: '30 consecutive daily solves', target: 30, metric: 'streak' as const },
  { id: 'century-100', title: 'Century Coder', requirement: 'Solve 100 unique challenges', target: 100, metric: 'solved' as const },
  { id: 'club-365', title: '365 Club', requirement: 'Complete all 365 season challenges', target: 365, metric: 'solved' as const },
];

export const CODE_ARENA_STORAGE_KEY = 'syllabus-code-arena-progress-v1';

export function getIstDateKey(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function getIstMidnightCountdown(): string {
  // Compute current IST offset (+05:30 = 330 min)
  const nowUtc = Date.now();
  const istMs = nowUtc + 330 * 60 * 1000;
  const istDate = new Date(istMs);
  const nextMidnightMs = Date.UTC(
    istDate.getUTCFullYear(),
    istDate.getUTCMonth(),
    istDate.getUTCDate() + 1,
    0, 0, 0
  );
  const diffSec = Math.max(0, Math.floor((nextMidnightMs - istMs) / 1000));
  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function getDayOfYearIst(): number {
  const nowUtc = Date.now();
  const istDate = new Date(nowUtc + 330 * 60 * 1000);
  const start = Date.UTC(istDate.getUTCFullYear(), 0, 1);
  const day = Math.floor((istDate.getTime() - start) / 86400000) + 1;
  return Math.max(1, Math.min(365, day));
}

export function getTodayChallenge(): CodingChallengeProblem {
  const day = getDayOfYearIst();
  return NATIVE_CHALLENGES[(day - 1) % NATIVE_CHALLENGES.length];
}

export function getCurriculumForDay(day: number): CurriculumBlock {
  return CURRICULUM_365.find((b) => day >= b.startDay && day <= b.endDay) ?? CURRICULUM_365[0];
}

export interface JsRunOutcome {
  passed: number;
  total: number;
  runtimeMs: number;
  error?: string;
  cases: {
    id: string;
    ok: boolean;
    input: string;
    expected: string;
    actual: string;
  }[];
}

/**
 * Non-competitive local browser practice runner for JavaScript sample tests.
 * Executes inside an isolated Blob Web Worker (no DOM, cookie, or localStorage access),
 * shadows network APIs inside the worker scope, and enforces a 2-second timeout.
 */
export async function runJsPracticeTests(code: string, problem: CodingChallengeProblem): Promise<JsRunOutcome> {
  const start = performance.now();
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return {
      passed: 0,
      total: problem.sampleTests.length,
      runtimeMs: 0,
      error: 'Web Worker sandbox is unavailable in this environment.',
      cases: [],
    };
  }

  const workerSource = `
    "use strict";
    // Disable network & storage APIs inside worker scope before user code runs
    self.fetch = undefined;
    self.XMLHttpRequest = undefined;
    self.WebSocket = undefined;
    self.EventSource = undefined;
    self.importScripts = undefined;
    self.indexedDB = undefined;
    self.caches = undefined;

    self.onmessage = function (ev) {
      var code = ev.data.code;
      var fnName = ev.data.fnName;
      var tests = ev.data.tests;
      try {
        var factory = new Function(
          '"use strict";\\n' + code + '\\nif (typeof ' + fnName + ' !== "function") { throw new Error("Define function ' + fnName + '(...)"); }\\nreturn ' + fnName + ';'
        );
        var fn = factory();
        var passed = 0;
        var cases = tests.map(function (tc) {
          try {
            var clonedArgs = JSON.parse(JSON.stringify(tc.args));
            var actual = fn.apply(null, clonedArgs);
            var ok = JSON.stringify(actual) === JSON.stringify(tc.expected);
            if (ok) passed += 1;
            return {
              id: tc.id,
              ok: ok,
              input: tc.displayInput,
              expected: JSON.stringify(tc.expected),
              actual: JSON.stringify(actual),
            };
          } catch (err) {
            return {
              id: tc.id,
              ok: false,
              input: tc.displayInput,
              expected: JSON.stringify(tc.expected),
              actual: err && err.message ? 'Error: ' + err.message : 'Runtime error',
            };
          }
        });
        self.postMessage({ passed: passed, total: tests.length, cases: cases });
      } catch (err) {
        self.postMessage({
          passed: 0,
          total: tests.length,
          error: err && err.message ? String(err.message) : 'Syntax error',
          cases: [],
        });
      }
    };
  `;

  const blob = new Blob([workerSource], { type: 'text/javascript' });
  const blobUrl = URL.createObjectURL(blob);

  return new Promise<JsRunOutcome>((resolve) => {
    const worker = new Worker(blobUrl);
    URL.revokeObjectURL(blobUrl);

    const timer = window.setTimeout(() => {
      worker.terminate();
      resolve({
        passed: 0,
        total: problem.sampleTests.length,
        runtimeMs: Math.max(1, Math.round(performance.now() - start)),
        error: 'Time Limit Exceeded (2000ms) — possible infinite loop terminated.',
        cases: [],
      });
    }, 2000);

    worker.onmessage = (ev: MessageEvent<{ passed: number; total: number; error?: string; cases: JsRunOutcome['cases'] }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve({
        passed: ev.data.passed,
        total: ev.data.total,
        runtimeMs: Math.max(1, Math.round(performance.now() - start)),
        error: ev.data.error,
        cases: ev.data.cases ?? [],
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      resolve({
        passed: 0,
        total: problem.sampleTests.length,
        runtimeMs: Math.max(1, Math.round(performance.now() - start)),
        error: err.message || 'Worker execution failed',
        cases: [],
      });
    };

    worker.postMessage({
      code,
      fnName: problem.functionName,
      tests: problem.sampleTests,
    });
  });
}

export function loadCodeArenaProgress(): CodeArenaProgress {
  const empty: CodeArenaProgress = {
    solvedProblemIds: [],
    solvedDates: [],
    streak: 0,
    longestStreak: 0,
    submissions: [],
    drafts: {},
  };
  if (typeof window === 'undefined') { return empty; }
  try {
    const raw = window.localStorage.getItem(CODE_ARENA_STORAGE_KEY);
    if (!raw) { return empty; }
    const parsed = JSON.parse(raw) as Partial<CodeArenaProgress>;
    return {
      solvedProblemIds: Array.isArray(parsed.solvedProblemIds) ? parsed.solvedProblemIds : [],
      solvedDates: Array.isArray(parsed.solvedDates) ? parsed.solvedDates : [],
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      longestStreak: typeof parsed.longestStreak === 'number' ? parsed.longestStreak : 0,
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
    };
  } catch {
    return empty;
  }
}

export function saveCodeArenaProgress(p: CodeArenaProgress): void {
  if (typeof window === 'undefined') { return; }
  try {
    window.localStorage.setItem(CODE_ARENA_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore storage quota errors
  }
}
