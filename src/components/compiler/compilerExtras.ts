/** Logos, error explanations, starters, sharing and output comparison for the online compiler. */

/** Original-colour logos come from the open-source Devicon set. Languages with no logo get a coloured badge. */
export const BRAND: Record<string, { icon?: string; color: string; short: string }> = {
  python: { icon: 'python/python-original', color: '#3776AB', short: 'Py' },
  javascript: { icon: 'javascript/javascript-original', color: '#F7DF1E', short: 'JS' },
  typescript: { icon: 'typescript/typescript-original', color: '#3178C6', short: 'TS' },
  java: { icon: 'java/java-original', color: '#E76F00', short: 'Jv' },
  c: { icon: 'c/c-original', color: '#5C6BC0', short: 'C' },
  cpp: { icon: 'cplusplus/cplusplus-original', color: '#00599C', short: 'C+' },
  csharp: { icon: 'csharp/csharp-original', color: '#9B4F96', short: 'C#' },
  go: { icon: 'go/go-original', color: '#00ADD8', short: 'Go' },
  rust: { icon: 'rust/rust-original', color: '#CE422B', short: 'Rs' },
  kotlin: { icon: 'kotlin/kotlin-original', color: '#7F52FF', short: 'Kt' },
  swift: { icon: 'swift/swift-original', color: '#F05138', short: 'Sw' },
  ruby: { icon: 'ruby/ruby-original', color: '#CC342D', short: 'Rb' },
  php: { icon: 'php/php-original', color: '#777BB4', short: 'PHP' },
  dart: { icon: 'dart/dart-original', color: '#0175C2', short: 'Dt' },
  scala: { icon: 'scala/scala-original', color: '#DC322F', short: 'Sc' },
  r: { icon: 'r/r-original', color: '#276DC3', short: 'R' },
  sql: { color: '#0F80CC', short: 'SQL' },
  bash: { icon: 'bash/bash-original', color: '#4EAA25', short: 'Sh' },
  perl: { icon: 'perl/perl-original', color: '#39457E', short: 'Pl' },
  lua: { icon: 'lua/lua-original', color: '#2C2D72', short: 'Lua' },
  haskell: { icon: 'haskell/haskell-original', color: '#5D4F85', short: 'Hs' },
  elixir: { icon: 'elixir/elixir-original', color: '#6E4A7E', short: 'Ex' },
  erlang: { icon: 'erlang/erlang-original', color: '#A90533', short: 'Er' },
  clojure: { icon: 'clojure/clojure-original', color: '#5881D8', short: 'Cj' },
  fsharp: { icon: 'fsharp/fsharp-original', color: '#378BBA', short: 'F#' },
  groovy: { icon: 'groovy/groovy-original', color: '#4298B8', short: 'Gy' },
  ocaml: { icon: 'ocaml/ocaml-original', color: '#EC6813', short: 'ML' },
  pascal: { color: '#E3A21A', short: 'Pas' },
  fortran: { icon: 'fortran/fortran-original', color: '#734F96', short: 'F90' },
  d: { color: '#B03931', short: 'D' },
  objc: { color: '#438EFF', short: 'ObjC' },
  vb: { color: '#945DB7', short: 'VB' },
  lisp: { color: '#3FB68B', short: 'Lisp' },
  prolog: { icon: 'prolog/prolog-original', color: '#74283C', short: 'Pl' },
  cobol: { icon: 'cobol/cobol-original', color: '#005CA5', short: 'Cob' },
  assembly: { color: '#6E4C13', short: 'Asm' },
};
export const iconUrl = (id: string) => (BRAND[id]?.icon ? `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${BRAND[id].icon}.svg` : null);

/* ───────── Explain this error (instant, no AI needed) ───────── */
const HINTS: { test: RegExp; title: string; fix: string }[] = [
  { test: /IndentationError|unexpected indent|expected an indented block/i, title: 'Indentation problem', fix: 'Python uses spaces to group code. Make every line in a block start at the same column, and indent after a line that ends with a colon.' },
  { test: /SyntaxError/i, title: 'Syntax error', fix: 'The code is not valid here. Look at the line named above and the one before it for a missing bracket, quote, colon or comma.' },
  { test: /NameError: name '([^']+)'|ReferenceError: (\w+) is not defined/i, title: 'Name not defined', fix: 'You used a variable or function before creating it, or misspelled it. Check the spelling and that it is defined above where you use it.' },
  { test: /TypeError.*(unsupported operand|can only concatenate|not callable|is not a function|not iterable)/i, title: 'Wrong type', fix: 'An operation got a value of the wrong kind, such as adding a number to text, or calling something that is not a function. Print the value and its type to check.' },
  { test: /ZeroDivisionError|division by zero|ArithmeticException/i, title: 'Division by zero', fix: 'Something is divided by 0. Check the divisor before dividing.' },
  { test: /IndexError|ArrayIndexOutOfBounds|out of range|IndexOutOfBounds/i, title: 'Index out of range', fix: 'You read a position past the end of a list or array. Valid positions run from 0 to length - 1.' },
  { test: /KeyError|KeyNotFound/i, title: 'Key not found', fix: 'That key is not in the dictionary or map. Check with "in" or use .get() first.' },
  { test: /ModuleNotFoundError|ImportError|Cannot find module|cannot find package/i, title: 'Module not available', fix: 'This runtime only has the standard library. Use built-in modules, or run the program on your own machine for third-party packages.' },
  { test: /EOFError|NoSuchElementException|Scanner|unexpected EOF/i, title: 'Program wanted input that was not given', fix: 'The program reads input() but the Input box is empty or has too few lines. Type one value per line in the Input box.' },
  { test: /NullPointerException|null pointer|Cannot read propert(y|ies) of (undefined|null)|segmentation fault|SIGSEGV/i, title: 'Using an empty value', fix: 'You used something that was never set (null, undefined or an invalid pointer). Check it is initialised before you use it.' },
  { test: /cannot find symbol|undeclared|undefined reference|not declared in this scope|was not declared/i, title: 'Unknown name at compile time', fix: 'The compiler cannot find that name. Check spelling, add the missing import or #include, and make sure it is declared before use.' },
  { test: /expected ';'|missing semicolon|';' expected|expected ';'/i, title: 'Missing semicolon', fix: 'A statement is missing its ending semicolon. Check the line before the one reported.' },
  { test: /class .* is public, should be declared in a file named/i, title: 'Java class name', fix: 'Name your public class Main, because the file is saved as Main.java.' },
  { test: /Time Limit|ran longer than/i, title: 'Too slow', fix: 'The program ran past the time limit. Look for an infinite loop or a loop inside a loop you can avoid with a map or sorting.' },
  { test: /MemoryError|out of memory|OutOfMemory|stack overflow|StackOverflow|RecursionError|maximum recursion/i, title: 'Memory or recursion limit', fix: 'Too much memory or too many nested calls. Add a base case to recursion, or use a loop.' },
];
export function explainError(text: string): { title: string; fix: string } | null {
  const h = HINTS.find((x) => x.test.test(text));
  return h ? { title: h.title, fix: h.fix } : null;
}

/* ───────── share links: the program travels in the URL hash ───────── */
export type Shared = { l: string; c: string; i?: string };
export const encodeShare = (s: Shared) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function decodeShare(hash: string): Shared | null {
  try {
    const m = hash.match(/c=([A-Za-z0-9_-]+)/);
    if (!m) { return null; }
    const pad = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const v = JSON.parse(decodeURIComponent(escape(atob(pad + '='.repeat((4 - (pad.length % 4)) % 4))))) as Shared;
    return typeof v.l === 'string' && typeof v.c === 'string' ? v : null;
  } catch { return null; }
}

/* ───────── test cases ───────── */
export type TestCase = { id: string; input: string; expected: string };
export type TestResult = { id: string; pass: boolean; got: string; error?: string; ms: number | null };
/** Compare ignoring trailing spaces and blank lines at the end, which most judges also ignore. */
export const sameOutput = (got: string, expected: string) => {
  const norm = (s: string) => s.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
  return norm(got) === norm(expected);
};

/* ───────── DSA starters, most asked in placements ───────── */
export type Starter = { id: string; title: string; code: Record<string, string>; input?: string; expected?: string };
export const STARTERS: Starter[] = [
  { id: 'two-sum', title: 'Two Sum (hash map)', input: '2 7 11 15\n9', expected: '0 1', code: {
    python: 'nums = list(map(int, input().split()))\ntarget = int(input())\nseen = {}\nfor i, n in enumerate(nums):\n    if target - n in seen:\n        print(seen[target - n], i)\n        break\n    seen[n] = i\n',
    javascript: 'const [a, t] = input.split("\\n");\nconst nums = a.split(" ").map(Number), target = Number(t);\nconst seen = new Map();\nfor (let i = 0; i < nums.length; i++) {\n  if (seen.has(target - nums[i])) { console.log(seen.get(target - nums[i]) + " " + i); break; }\n  seen.set(nums[i], i);\n}\n',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    string line; getline(cin, line);\n    stringstream ss(line); vector<int> a; int x;\n    while (ss >> x) a.push_back(x);\n    int t; cin >> t;\n    unordered_map<int,int> seen;\n    for (int i = 0; i < (int)a.size(); i++) {\n        if (seen.count(t - a[i])) { cout << seen[t - a[i]] << " " << i << endl; return 0; }\n        seen[a[i]] = i;\n    }\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] p = sc.nextLine().trim().split(" ");\n        int t = sc.nextInt();\n        Map<Integer,Integer> seen = new HashMap<>();\n        for (int i = 0; i < p.length; i++) {\n            int n = Integer.parseInt(p[i]);\n            if (seen.containsKey(t - n)) { System.out.println(seen.get(t - n) + " " + i); return; }\n            seen.put(n, i);\n        }\n    }\n}\n' } },
  { id: 'binary-search', title: 'Binary search', input: '1 3 5 7 9 11\n7', expected: '3', code: {
    python: 'a = list(map(int, input().split()))\nx = int(input())\nlo, hi = 0, len(a) - 1\nans = -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == x:\n        ans = mid\n        break\n    if a[mid] < x:\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(ans)\n',
    javascript: 'const [a, x] = input.split("\\n");\nconst arr = a.split(" ").map(Number), t = Number(x);\nlet lo = 0, hi = arr.length - 1, ans = -1;\nwhile (lo <= hi) {\n  const mid = (lo + hi) >> 1;\n  if (arr[mid] === t) { ans = mid; break; }\n  if (arr[mid] < t) lo = mid + 1; else hi = mid - 1;\n}\nconsole.log(ans);\n',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    string line; getline(cin, line);\n    stringstream ss(line); vector<int> a; int v;\n    while (ss >> v) a.push_back(v);\n    int x; cin >> x;\n    int lo = 0, hi = a.size() - 1, ans = -1;\n    while (lo <= hi) {\n        int mid = (lo + hi) / 2;\n        if (a[mid] == x) { ans = mid; break; }\n        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;\n    }\n    cout << ans << endl;\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String[] p = sc.nextLine().trim().split(" ");\n        int x = sc.nextInt();\n        int lo = 0, hi = p.length - 1, ans = -1;\n        while (lo <= hi) {\n            int mid = (lo + hi) / 2, v = Integer.parseInt(p[mid]);\n            if (v == x) { ans = mid; break; }\n            if (v < x) lo = mid + 1; else hi = mid - 1;\n        }\n        System.out.println(ans);\n    }\n}\n' } },
  { id: 'fibonacci-dp', title: 'Fibonacci (dynamic programming)', input: '10', expected: '55', code: {
    python: 'n = int(input())\nf = [0, 1]\nfor i in range(2, n + 1):\n    f.append(f[-1] + f[-2])\nprint(f[n])\n',
    javascript: 'const n = Number(input.trim());\nconst f = [0, 1];\nfor (let i = 2; i <= n; i++) f.push(f[i - 1] + f[i - 2]);\nconsole.log(f[n]);\n',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    int n; cin >> n;\n    vector<long long> f(max(2, n + 1), 1);\n    f[0] = 0;\n    for (int i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2];\n    cout << f[n] << endl;\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        int n = new Scanner(System.in).nextInt();\n        long[] f = new long[Math.max(2, n + 1)];\n        f[1] = 1;\n        for (int i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2];\n        System.out.println(f[n]);\n    }\n}\n' } },
  { id: 'palindrome', title: 'Valid palindrome', input: 'A man, a plan, a canal: Panama', expected: 'true', code: {
    python: 's = input()\nt = [c.lower() for c in s if c.isalnum()]\nprint(str(t == t[::-1]).lower())\n',
    javascript: 'const t = input.toLowerCase().replace(/[^a-z0-9]/g, "");\nconsole.log(String(t === [...t].reverse().join("")));\n',
    cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    string s, t; getline(cin, s);\n    for (char c : s) if (isalnum(c)) t += tolower(c);\n    string r(t.rbegin(), t.rend());\n    cout << (t == r ? "true" : "false") << endl;\n}\n',
    java: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        String s = new Scanner(System.in).nextLine().toLowerCase().replaceAll("[^a-z0-9]", "");\n        System.out.println(s.equals(new StringBuilder(s).reverse().toString()));\n    }\n}\n' } },
];
