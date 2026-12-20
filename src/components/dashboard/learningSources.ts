/** Where to learn: YouTube creators by topic and spoken language, and institutional course catalogues. */
export const TOPICS = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'C#', 'Go', 'Rust', 'Kotlin', 'SQL', 'HTML & CSS', 'React', 'Node.js',
  'Data Structures & Algorithms', 'System Design', 'DBMS', 'Operating Systems', 'Computer Networks', 'Machine Learning', 'Data Science', 'DevOps & Cloud', 'Spring Boot', 'Git & GitHub',
] as const;
export type Topic = (typeof TOPICS)[number];
export const SPOKEN = ['English', 'Hindi', 'Telugu', 'Tamil'] as const;
export type Spoken = (typeof SPOKEN)[number];

export type Creator = { id: string; name: string; spoken: Spoken[]; topics: Topic[]; about: string };
export const CREATORS: Creator[] = [
  { id: 'fcc', name: 'freeCodeCamp.org', spoken: ['English'], about: 'Full-length courses on almost everything.', topics: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'C++', 'C#', 'Go', 'Rust', 'Kotlin', 'SQL', 'HTML & CSS', 'React', 'Node.js', 'Data Structures & Algorithms', 'System Design', 'Machine Learning', 'Data Science', 'DevOps & Cloud', 'Git & GitHub'] },
  { id: 'mosh', name: 'Programming with Mosh', spoken: ['English'], about: 'Clear, structured beginner courses.', topics: ['Python', 'JavaScript', 'Java', 'C#', 'SQL', 'React', 'Node.js', 'Data Science', 'Git & GitHub'] },
  { id: 'traversy', name: 'Traversy Media', spoken: ['English'], about: 'Practical web development crash courses.', topics: ['JavaScript', 'HTML & CSS', 'React', 'Node.js', 'Python', 'SQL'] },
  { id: 'netninja', name: 'The Net Ninja', spoken: ['English'], about: 'Short playlists, one idea per video.', topics: ['JavaScript', 'HTML & CSS', 'React', 'Node.js', 'TypeScript', 'Git & GitHub'] },
  { id: 'corey', name: 'Corey Schafer', spoken: ['English'], about: 'The most-recommended Python playlists.', topics: ['Python', 'Git & GitHub', 'SQL'] },
  { id: 'techwithtim', name: 'Tech With Tim', spoken: ['English'], about: 'Python projects and beginner tutorials.', topics: ['Python', 'Machine Learning', 'JavaScript'] },
  { id: 'brocode', name: 'Bro Code', spoken: ['English'], about: 'Complete courses in one sitting.', topics: ['Java', 'C++', 'Python', 'C#', 'JavaScript', 'SQL', 'HTML & CSS'] },
  { id: 'telusko', name: 'Telusko', spoken: ['English'], about: 'Java, Spring and Python from the basics.', topics: ['Java', 'Spring Boot', 'Python', 'Data Structures & Algorithms', 'DevOps & Cloud'] },
  { id: 'abdulbari', name: 'Abdul Bari', spoken: ['English'], about: 'Algorithms and data structures, explained visually.', topics: ['Data Structures & Algorithms', 'C', 'C++', 'Operating Systems', 'Java'] },
  { id: 'neso', name: 'Neso Academy', spoken: ['English'], about: 'University-style lecture series.', topics: ['C', 'Operating Systems', 'DBMS', 'Computer Networks', 'Data Structures & Algorithms'] },
  { id: 'jenny', name: "Jenny's Lectures CS IT", spoken: ['English'], about: 'Exam-oriented CS theory.', topics: ['Data Structures & Algorithms', 'DBMS', 'C', 'Operating Systems', 'Computer Networks'] },
  { id: 'neetcode', name: 'NeetCode', spoken: ['English'], about: 'Interview problems with clear walkthroughs.', topics: ['Data Structures & Algorithms', 'System Design', 'Python'] },
  { id: 'kunal', name: 'Kunal Kushwaha', spoken: ['English', 'Hindi'], about: 'DSA with Java, Git and open source.', topics: ['Data Structures & Algorithms', 'Java', 'Git & GitHub', 'DevOps & Cloud'] },
  { id: 'striver', name: 'take U forward', spoken: ['English', 'Hindi'], about: "Striver's DSA and system design series.", topics: ['Data Structures & Algorithms', 'System Design', 'SQL', 'Operating Systems', 'DBMS'] },
  { id: 'codewithharry', name: 'CodeWithHarry', spoken: ['Hindi'], about: 'Hindi full courses from beginner level.', topics: ['Python', 'JavaScript', 'C', 'C++', 'Java', 'HTML & CSS', 'React', 'Node.js', 'Data Structures & Algorithms', 'SQL', 'Machine Learning', 'Git & GitHub'] },
  { id: 'apna', name: 'Apna College', spoken: ['Hindi', 'English'], about: 'Placement-focused Java, C++ and web series.', topics: ['Java', 'C++', 'Data Structures & Algorithms', 'HTML & CSS', 'JavaScript', 'SQL', 'Python', 'DBMS', 'Operating Systems'] },
  { id: 'lovebabbar', name: 'CodeHelp - by Babbar', spoken: ['Hindi'], about: 'Hindi DSA and web development.', topics: ['Data Structures & Algorithms', 'C++', 'Java', 'JavaScript', 'React', 'Node.js', 'System Design'] },
  { id: 'gatesmashers', name: 'Gate Smashers', spoken: ['Hindi'], about: 'Core CS subjects in Hindi.', topics: ['DBMS', 'Operating Systems', 'Computer Networks', 'Data Structures & Algorithms', 'SQL', 'C'] },
  { id: 'hitesh', name: 'Hitesh Choudhary', spoken: ['Hindi', 'English'], about: 'Full stack and Python in Hindi.', topics: ['JavaScript', 'Python', 'React', 'Node.js', 'HTML & CSS', 'Git & GitHub', 'DevOps & Cloud', 'TypeScript'] },
  { id: 'telugucomp', name: 'Telugu Computer World', spoken: ['Telugu'], about: 'Programming and web basics in Telugu.', topics: ['Python', 'Java', 'C', 'HTML & CSS', 'JavaScript', 'SQL'] },
  { id: 'logicfirst', name: 'Logic First Tamil', spoken: ['Tamil'], about: 'Programming concepts in Tamil.', topics: ['Python', 'Java', 'C', 'Data Structures & Algorithms', 'HTML & CSS'] },
  { id: 'errorclever', name: 'Error Makes Clever', spoken: ['Tamil'], about: 'Tamil tutorials for programming and web.', topics: ['Python', 'Java', 'JavaScript', 'HTML & CSS', 'React', 'Data Structures & Algorithms'] },
];

const yt = (q: string, filter: 'playlist' | 'channel') => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=${filter === 'playlist' ? 'EgIQAw%3D%3D' : 'EgIQAg%3D%3D'}`;
/** Playlists by this creator on this topic (YouTube search with the playlist filter on). */
export const playlistUrl = (creator: string, topic: string, spoken?: string) => yt(`${creator} ${topic} full course${spoken && spoken !== 'English' ? ` ${spoken}` : ''}`, 'playlist');
export const channelUrl = (creator: string) => yt(creator, 'channel');
/** Any topic in any spoken language, from every creator. */
export const anyPlaylistUrl = (topic: string, spoken: string) => yt(`${topic} full course playlist${spoken !== 'English' ? ` in ${spoken}` : ''}`, 'playlist');

export type Institution = { id: string; name: string; region: 'India' | 'Global'; cert: 'Free' | 'Free to learn, paid certificate' | 'Paid'; color: string; short: string; about: string; url: (q: string) => string; home: string };
const enc = encodeURIComponent;
export const INSTITUTIONS: Institution[] = [
  { id: 'nptel', name: 'NPTEL (IITs and IISc)', region: 'India', cert: 'Free to learn, paid certificate', color: '#B3261E', short: 'NP', about: 'Recorded and live courses from the IITs and IISc, with proctored exams.', home: 'https://nptel.ac.in/courses', url: (q) => yt(`NPTEL ${q}`, 'playlist') },
  { id: 'swayam', name: 'SWAYAM', region: 'India', cert: 'Free to learn, paid certificate', color: '#F58220', short: 'SW', about: "Government of India's platform with UGC-credit transferable courses.", home: 'https://swayam.gov.in/explorer', url: (q) => `https://swayam.gov.in/explorer?searchText=${enc(q)}` },
  { id: 'mitocw', name: 'MIT OpenCourseWare', region: 'Global', cert: 'Free', color: '#A31F34', short: 'MIT', about: 'Lecture videos, notes and assignments from real MIT courses.', home: 'https://ocw.mit.edu/', url: (q) => `https://ocw.mit.edu/search/?q=${enc(q)}` },
  { id: 'cs50', name: 'Harvard CS50', region: 'Global', cert: 'Free to learn, paid certificate', color: '#A51C30', short: 'CS50', about: "Harvard's introduction to computer science and its follow-on tracks.", home: 'https://cs50.harvard.edu/x/', url: () => 'https://cs50.harvard.edu/x/' },
  { id: 'stanford', name: 'Stanford Online', region: 'Global', cert: 'Free to learn, paid certificate', color: '#8C1515', short: 'SU', about: 'Stanford lectures and courses, including CS and machine learning.', home: 'https://online.stanford.edu/', url: (q) => yt(`Stanford ${q} lecture`, 'playlist') },
  { id: 'coursera', name: 'Coursera', region: 'Global', cert: 'Free to learn, paid certificate', color: '#0056D2', short: 'Co', about: 'University and industry courses. Audit most of them for free.', home: 'https://www.coursera.org/', url: (q) => `https://www.coursera.org/search?query=${enc(q)}` },
  { id: 'edx', name: 'edX', region: 'Global', cert: 'Free to learn, paid certificate', color: '#02262B', short: 'edX', about: 'Courses from Harvard, MIT, IIMs and more.', home: 'https://www.edx.org/', url: (q) => `https://www.edx.org/search?q=${enc(q)}` },
  { id: 'khan', name: 'Khan Academy', region: 'Global', cert: 'Free', color: '#14BF96', short: 'KA', about: 'Free lessons in maths, computing and science.', home: 'https://www.khanacademy.org/', url: (q) => `https://www.khanacademy.org/search?page_search_query=${enc(q)}` },
  { id: 'fcc-learn', name: 'freeCodeCamp Learn', region: 'Global', cert: 'Free', color: '#0A0A23', short: 'fCC', about: 'Interactive certifications in web, Python, data and ML.', home: 'https://www.freecodecamp.org/learn', url: () => 'https://www.freecodecamp.org/learn' },
  { id: 'mslearn', name: 'Microsoft Learn', region: 'Global', cert: 'Free', color: '#0078D4', short: 'MS', about: 'Free learning paths for Azure, .NET, Python, SQL and AI.', home: 'https://learn.microsoft.com/training/', url: (q) => `https://learn.microsoft.com/en-us/training/browse/?terms=${enc(q)}` },
  { id: 'gcloud', name: 'Google Cloud Skills Boost', region: 'Global', cert: 'Free to learn, paid certificate', color: '#4285F4', short: 'GC', about: 'Hands-on Google Cloud labs and learning paths.', home: 'https://www.cloudskillsboost.google/', url: (q) => `https://www.cloudskillsboost.google/catalog?keywords=${enc(q)}` },
  { id: 'aws', name: 'AWS Skill Builder', region: 'Global', cert: 'Free to learn, paid certificate', color: '#FF9900', short: 'AWS', about: 'Free AWS digital courses and exam prep.', home: 'https://skillbuilder.aws/', url: (q) => `https://skillbuilder.aws/search?searchText=${enc(q)}` },
];
