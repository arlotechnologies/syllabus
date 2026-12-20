/**
 * Syllabus Events 2.0 & Organization Portal — Shared Domain Model.
 * Preserves the six existing event categories in their exact order.
 */

export type EventCategory = 'Hackathon' | 'Workshop' | 'Info session' | 'Webinar' | 'Meetup' | 'Competition';
export const EVENT_CATEGORIES: EventCategory[] = ['Hackathon', 'Workshop', 'Info session', 'Webinar', 'Meetup', 'Competition'];

export type EventMode = 'online' | 'in_person' | 'hybrid';
export type EventTemplate =
  | 'hackathon-pro'
  | 'workshop-studio'
  | 'conference-elite'
  | 'webinar-minimal'
  | 'campus-connect'
  | 'competition-arena';

export type OrganizationType =
  | 'College'
  | 'University'
  | 'Student club'
  | 'Company'
  | 'Startup'
  | 'Training institute'
  | 'NGO'
  | 'Professional community';

export type EventOrg = {
  id: string;
  slug: string;
  name: string;
  type: OrganizationType;
  email: string;
  city: string;
  website: string;
  description: string;
  verified: boolean;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedAt: string | null;
};

export type EventRecord = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: EventCategory;
  mode: EventMode;
  template: EventTemplate;
  orgId: string;
  orgName: string;
  orgVerified: boolean;
  start: string;
  end: string;
  timezone: string;
  place: string;
  priceInr: number; // 0 = Free
  capacity: number; // 0 = Unlimited
  registeredCount: number;
  teamSize: string;
  prizePool: string;
  certificateAvailable: boolean;
  coverGradient: string;
  tags: string[];
  about: string;
  highlights: string[];
  agenda: { time: string; title: string; speaker?: string }[];
  speakers: { name: string; role: string; org: string }[];
  faqs: { q: string; a: string }[];
  featured?: boolean;
};

export type EventRegistration = {
  id: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  eventStart: string;
  eventPlace: string;
  orgName: string;
  participantName: string;
  participantEmail: string;
  ticketLabel: string;
  priceInr: number;
  passToken: string; // opaque check-in token (no raw PII)
  status: 'confirmed' | 'waitlisted' | 'attended' | 'cancelled';
  paymentStatus: 'not_required' | 'paid' | 'refund_pending';
  registeredAt: string;
};

export type EventCertificate = {
  certificateId: string;
  eventTitle: string;
  orgName: string;
  recipientName: string;
  type: 'Participation' | 'Completion' | 'Winner' | 'Achievement';
  issuedAt: string;
  status: 'valid' | 'revoked';
};

export const TEMPLATE_LABELS: Record<EventTemplate, string> = {
  'hackathon-pro': 'Hackathon Pro',
  'workshop-studio': 'Workshop Studio',
  'conference-elite': 'Conference Elite',
  'webinar-minimal': 'Webinar Minimal',
  'campus-connect': 'Campus Connect',
  'competition-arena': 'Competition Arena',
};

const relIso = (days: number, hour: number, durHours = 2) => {
  const s = new Date();
  s.setDate(s.getDate() + days);
  s.setHours(hour, 0, 0, 0);
  const e = new Date(s.getTime() + durHours * 3_600_000);
  return { start: s.toISOString(), end: e.toISOString() };
};

export function seedOrganizations(): EventOrg[] {
  return [
    {
      id: 'org-syllabus', slug: 'syllabus-india', name: 'Syllabus India', type: 'Company',
      email: 'events@syllabus.in', city: 'Hyderabad', website: 'https://syllabus.in',
      description: 'Official campus placement, hackathon, and career mentorship programs by Syllabus.',
      verified: true, status: 'approved', submittedAt: null,
    },
    {
      id: 'org-iit-club', slug: 'innovation-cell', name: 'Campus Innovation Cell', type: 'Student club',
      email: 'cell@campus.edu', city: 'Hyderabad', website: '',
      description: 'Verified university student technical council hosting hackathons and coding sprints.',
      verified: true, status: 'approved', submittedAt: null,
    },
    {
      id: 'org-vlsi', slug: 'silicon-learning-lab', name: 'Silicon Learning Lab', type: 'Training institute',
      email: 'workshops@siliconlab.in', city: 'Bengaluru', website: '',
      description: 'Core electronics, FPGA, and embedded systems bootcamps for engineering students.',
      verified: true, status: 'approved', submittedAt: null,
    },
  ];
}

export function seedEvents(): EventRecord[] {
  const d1 = relIso(14, 9, 30);
  const d2 = relIso(4, 18, 1.5);
  const d3 = relIso(6, 10, 24);
  const d4 = relIso(9, 15, 2);
  const d5 = relIso(2, 11, 2);
  const d6 = relIso(19, 10, 6);
  const p1 = relIso(-8, 10, 3);

  return [
    {
      id: 'ev-nih-2027',
      slug: 'national-innovation-hackathon-2027',
      title: 'National Innovation Hackathon 2027',
      subtitle: 'Build. Innovate. Compete with the sharpest student builders across India.',
      category: 'Hackathon',
      mode: 'hybrid',
      template: 'hackathon-pro',
      orgId: 'org-syllabus',
      orgName: 'Syllabus India',
      orgVerified: true,
      start: d1.start,
      end: d1.end,
      timezone: 'Asia/Kolkata',
      place: 'Innovation Centre, Hyderabad + Online',
      priceInr: 0,
      capacity: 250,
      registeredCount: 184,
      teamSize: '2–4',
      prizePool: '₹1,00,000 + PPO Fast-track',
      certificateAvailable: true,
      coverGradient: 'from-[#0f172a] via-[#1e3a8a] to-[#2563eb]',
      tags: ['AI', 'Full-Stack', 'FinTech', 'Cloud'],
      about: 'A 30-hour flagship hackathon where teams build production-ready prototypes solving real campus, fintech, and AI workflow problems. Mentored by engineers from top product companies.',
      highlights: ['₹1,00,000 prize pool', '30-hour mentored build sprint', 'Verified QR passes & certificates', 'Recruiter showcase on final day'],
      agenda: [
        { time: 'Day 1 · 09:00 AM', title: 'Opening Keynote & Problem Statements' },
        { time: 'Day 1 · 11:00 AM', title: 'Hacking Begins + Mentor Clinics' },
        { time: 'Day 2 · 01:00 PM', title: 'Final Project Submissions' },
        { time: 'Day 2 · 03:00 PM', title: 'Live Judging & Awards Ceremony' },
      ],
      speakers: [
        { name: 'Neha Kapoor', role: 'Staff Software Engineer', org: 'Google India' },
        { name: 'Rahul Menon', role: 'Senior HR Partner', org: 'TCS' },
      ],
      faqs: [
        { q: 'Who can participate?', a: 'Any undergraduate or postgraduate student across India.' },
        { q: 'Will participants receive certificates?', a: 'Yes, verified digital certificates with QR verification are issued after check-in and submission.' },
      ],
      featured: true,
    },
    {
      id: 'ev-fpga-ws',
      slug: 'fpga-design-workshop',
      title: 'FPGA & RTL Design Hands-On Workshop',
      subtitle: 'From Verilog fundamentals to timing closure and real FPGA synthesis.',
      category: 'Workshop',
      mode: 'online',
      template: 'workshop-studio',
      orgId: 'org-vlsi',
      orgName: 'Silicon Learning Lab',
      orgVerified: true,
      start: d4.start,
      end: d4.end,
      timezone: 'Asia/Kolkata',
      place: 'Online (Live Lab)',
      priceInr: 299,
      capacity: 80,
      registeredCount: 56,
      teamSize: 'Solo',
      prizePool: 'Completion Certificate',
      certificateAvailable: true,
      coverGradient: 'from-[#0b3b59] via-[#0284c7] to-[#38bdf8]',
      tags: ['VLSI', 'FPGA', 'Verilog', 'ECE'],
      about: 'A practical 2-hour engineering workshop covering RTL coding best practices, FSM synthesis, and core semiconductor interview prep.',
      highlights: ['Live Vivado walkthrough', 'Downloadable Verilog lab sheets', 'Verified completion certificate'],
      agenda: [
        { time: '03:00 PM', title: 'RTL Design & Synthesis Overview', speaker: 'Arjun Nair' },
        { time: '04:00 PM', title: 'Hands-on FSM & Timing Debugging' },
      ],
      speakers: [{ name: 'Arjun Nair', role: 'Senior RTL Design Engineer', org: 'Qualcomm' }],
      faqs: [{ q: 'Are prerequisites required?', a: 'Basic digital logic knowledge is recommended.' }],
    },
    {
      id: 'ev-dsa-comp',
      slug: 'dsa-sprint-24h-challenge',
      title: 'DSA Sprint: 24-Hour Coding Challenge',
      subtitle: 'Solve graded placement problems solo and climb the live campus leaderboard.',
      category: 'Competition',
      mode: 'online',
      template: 'competition-arena',
      orgId: 'org-iit-club',
      orgName: 'Campus Innovation Cell',
      orgVerified: true,
      start: d3.start,
      end: d3.end,
      timezone: 'Asia/Kolkata',
      place: 'Online Judge',
      priceInr: 0,
      capacity: 150,
      registeredCount: 112,
      teamSize: 'Solo',
      prizePool: '₹25,000 + XP Coins',
      certificateAvailable: true,
      coverGradient: 'from-[#1e1b4b] via-[#3730a3] to-[#4f46e5]',
      tags: ['DSA', 'Algorithms', 'Placement'],
      about: 'Timed competitive programming sprint styled after product-company online assessments.',
      highlights: ['Live scoreboard', 'Automated test-case evaluation', 'Top 10 winner certificates'],
      agenda: [{ time: '10:00 AM', title: 'Round 1 Opens (24h Window)' }],
      speakers: [],
      faqs: [{ q: 'Which languages are supported?', a: 'C++, Java, Python, and JavaScript.' }],
    },
    {
      id: 'ev-hiring-webinar',
      slug: 'fireside-chat-hiring-lead',
      title: 'Fireside Chat with a Hiring Lead',
      subtitle: 'How recruiters scan resumes in 7 seconds and what gets you shortlisted.',
      category: 'Webinar',
      mode: 'online',
      template: 'webinar-minimal',
      orgId: 'org-syllabus',
      orgName: 'Syllabus India',
      orgVerified: true,
      start: d2.start,
      end: d2.end,
      timezone: 'Asia/Kolkata',
      place: 'Online (Google Meet)',
      priceInr: 0,
      capacity: 500,
      registeredCount: 318,
      teamSize: 'Solo',
      prizePool: 'Live Q&A',
      certificateAvailable: true,
      coverGradient: 'from-[#0f172a] via-[#1d4ed8] to-[#3b82f6]',
      tags: ['ATS', 'Resumes', 'Hiring'],
      about: 'Unfiltered walkthrough of real resume shortlisting criteria, interview mistakes, and offer negotiation.',
      highlights: ['Live resume teardown', 'Interactive Q&A', 'Recording for registered attendees'],
      agenda: [{ time: '06:00 PM', title: 'Resume Teardown & Q&A', speaker: 'Rahul Menon' }],
      speakers: [{ name: 'Rahul Menon', role: 'Senior HR Partner', org: 'TCS' }],
      faqs: [],
    },
    {
      id: 'ev-campus-info',
      slug: 'campus-placement-info-session',
      title: 'Campus Info Session: Learn, Build, Grow',
      subtitle: 'Placement season rules, eligibility tracking, and preparation roadmap.',
      category: 'Info session',
      mode: 'in_person',
      template: 'campus-connect',
      orgId: 'org-iit-club',
      orgName: 'Campus Innovation Cell',
      orgVerified: true,
      start: d5.start,
      end: d5.end,
      timezone: 'Asia/Kolkata',
      place: 'Main Seminar Hall',
      priceInr: 0,
      capacity: 200,
      registeredCount: 145,
      teamSize: 'Solo',
      prizePool: 'Placement Kit',
      certificateAvailable: false,
      coverGradient: 'from-[#1e293b] via-[#334155] to-[#475569]',
      tags: ['Placements', 'Eligibility', 'Campus'],
      about: 'Everything final-year and pre-final-year students need to know before Day-1 campus drives.',
      highlights: ['Drive calendar reveal', 'Eligibility Q&A', 'Mock test schedule'],
      agenda: [{ time: '11:00 AM', title: 'Placement Policy Briefing' }],
      speakers: [],
      faqs: [],
    },
    {
      id: 'ev-cloud-meetup',
      slug: 'cloud-community-day',
      title: 'Cloud & DevOps Community Day',
      subtitle: 'Talks and live labs on Kubernetes, Docker, CI/CD, and cloud careers.',
      category: 'Meetup',
      mode: 'hybrid',
      template: 'conference-elite',
      orgId: 'org-syllabus',
      orgName: 'Syllabus India',
      orgVerified: true,
      start: d6.start,
      end: d6.end,
      timezone: 'Asia/Kolkata',
      place: 'Tech Hub + Live Stream',
      priceInr: 0,
      capacity: 120,
      registeredCount: 74,
      teamSize: 'Solo',
      prizePool: 'Networking + Swag',
      certificateAvailable: true,
      coverGradient: 'from-[#064e3b] via-[#047857] to-[#10b981]',
      tags: ['Cloud', 'Kubernetes', 'DevOps'],
      about: 'Meet cloud engineers, learn modern deployment workflows, and network with verified mentors.',
      highlights: ['3 practitioner talks', 'Live container lab', 'Verified attendance badge'],
      agenda: [{ time: '10:00 AM', title: 'Zero-Downtime Deploys on Cloud' }],
      speakers: [],
      faqs: [],
    },
    {
      id: 'ev-aptitude-past',
      slug: 'aptitude-bootcamp-completed',
      title: 'Aptitude Bootcamp (Completed)',
      subtitle: 'Quant, logical reasoning, and speed-solving shortcuts for campus assessments.',
      category: 'Workshop',
      mode: 'in_person',
      template: 'workshop-studio',
      orgId: 'org-iit-club',
      orgName: 'Campus Innovation Cell',
      orgVerified: true,
      start: p1.start,
      end: p1.end,
      timezone: 'Asia/Kolkata',
      place: 'Seminar Hall',
      priceInr: 0,
      capacity: 100,
      registeredCount: 94,
      teamSize: 'Solo',
      prizePool: 'Certificate Issued',
      certificateAvailable: true,
      coverGradient: 'from-[#334155] via-[#475569] to-[#64748b]',
      tags: ['Aptitude', 'Campus Tests'],
      about: 'Completed bootcamp covering company-style quantitative and verbal shortcuts.',
      highlights: ['Practice workbook', 'Verified certificates issued'],
      agenda: [],
      speakers: [],
      faqs: [],
    },
  ];
}

export function seedCertificates(): EventCertificate[] {
  return [
    {
      certificateId: 'SYL-CERT-2026-APT001',
      eventTitle: 'Aptitude Bootcamp (Completed)',
      orgName: 'Campus Innovation Cell',
      recipientName: 'Aarav Sharma',
      type: 'Completion',
      issuedAt: new Date(Date.now() - 6 * 86_400_000).toISOString().slice(0, 10),
      status: 'valid',
    },
  ];
}
