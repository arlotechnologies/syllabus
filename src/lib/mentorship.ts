/**
 * Syllabus Mentorship 2.0 — Shared Domain Model, Pricing Engine, SLA & Verified Directory Seed.
 * Money is always stored and computed in integer minor units (paise for INR; e.g. ₹499 = 49900).
 */

export type MentorshipCategory = 'CV review' | 'Placement support' | 'Interview prep' | 'Career guidance';

export const PRIMARY_CATEGORIES: MentorshipCategory[] = [
  'CV review',
  'Placement support',
  'Interview prep',
  'Career guidance',
];

export const SUPPORTED_INDUSTRIES = {
  Technology: [
    'Software development',
    'Artificial intelligence',
    'Machine learning',
    'Cybersecurity',
    'Cloud computing',
    'Data science',
    'Web development',
    'Mobile development',
  ],
  Engineering: [
    'Electronics',
    'Embedded systems',
    'VLSI',
    'FPGA and CPLD',
    'Robotics',
    'Mechanical engineering',
    'Civil engineering',
    'Telecommunications',
  ],
  'Business & others': [
    'Marketing',
    'Finance',
    'Human resources',
    'Product management',
    'Entrepreneurship',
    'Consulting',
    'Higher education',
    'Research',
  ],
} as const;

export const ALL_INDUSTRIES: string[] = Object.values(SUPPORTED_INDUSTRIES).flat();

export type MentorBadgeId =
  | 'syllabus_verified'
  | 'identity_verified'
  | 'employment_verified'
  | 'education_verified'
  | 'certification_verified'
  | 'alumni_mentor'
  | 'top_rated'
  | 'experienced_mentor'
  | 'industry_expert';

export const MENTOR_BADGE_META: Record<MentorBadgeId, { label: string; desc: string; tone: 'green' | 'cyan' | 'violet' | 'yellow' }> = {
  syllabus_verified: { label: 'Syllabus Verified', desc: 'Passed platform review', tone: 'green' },
  identity_verified: { label: 'Identity Verified', desc: 'Identity checked by reviewers', tone: 'green' },
  employment_verified: { label: 'Employment Verified', desc: 'Current/past employment confirmed', tone: 'cyan' },
  education_verified: { label: 'Education Verified', desc: 'Academic credential confirmed', tone: 'cyan' },
  certification_verified: { label: 'Certification Verified', desc: 'Professional certification checked', tone: 'violet' },
  alumni_mentor: { label: 'Alumni Mentor', desc: 'Verified university alumni', tone: 'violet' },
  top_rated: { label: 'Top Rated', desc: 'Earned from verified student reviews', tone: 'yellow' },
  experienced_mentor: { label: 'Experienced Mentor', desc: 'Earned from completed sessions', tone: 'yellow' },
  industry_expert: { label: 'Industry Expert', desc: 'Meets senior experience criteria', tone: 'green' },
};

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'changes_required'
  | 'resubmitted'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'revoked';

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'expired'
  | 'no_show';

export type PaymentStatus =
  | 'not_required'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refund_pending'
  | 'refunded'
  | 'partially_refunded'
  | 'disputed';

export type PayoutStatus =
  | 'not_eligible'
  | 'pending'
  | 'processing'
  | 'settled'
  | 'failed'
  | 'on_hold'
  | 'reversed';

export type MentorService = {
  id: string;
  mentorId: string;
  category: MentorshipCategory;
  title: string;
  description: string;
  durationMinutes: number;
  priceMinor: number; // integer paise (0 = Free)
  currency: 'INR';
  preparationRequirements: string;
  expectedOutcomes: string;
  language: string;
  cancellationPolicy: string;
  isActive: boolean;
};

export type PublicMentor = {
  id: string;
  username: string;
  name: string;
  headline: string;
  designation: string;
  organization: string;
  yearsExperience: number;
  experienceBand: 'student' | 'early' | 'experienced';
  industry: string;
  bio: string;
  education: { degree: string; institution: string; year: string; specialization: string }[];
  certifications: { name: string; authority: string; credentialUrl?: string }[];
  expertise: string[];
  categories: MentorshipCategory[];
  languages: string[];
  city: string;
  country: string;
  timezone: string;
  rating: number;
  reviewCount: number;
  completedSessions: number;
  mentorshipHours: number;
  nextAvailable: string;
  availabilityBucket: 'today' | 'tomorrow' | 'this_week';
  badges: MentorBadgeId[];
  services: MentorService[];
  reviews: { id: string; studentName: string; rating: number; comment: string; createdAt: string }[];
  meetingPlatform: 'Google Meet' | 'Zoom' | 'Microsoft Teams';
};

export type MentorApplicationRecord = {
  id: string;
  applicantName: string;
  displayName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  timezone: string;
  languages: string[];
  headline: string;
  designation: string;
  organization: string;
  employmentType: string;
  yearsExperience: number;
  industry: string;
  bio: string;
  expertise: string[];
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  highestQualification: string;
  institution: string;
  specialization: string;
  graduationYear: string;
  certifications: string;
  verificationType: string;
  evidenceSummary: string;
  categories: MentorshipCategory[];
  sampleServiceTitle: string;
  sampleServiceDuration: number;
  sampleServicePriceInr: number;
  meetingPlatform: 'Google Meet' | 'Zoom' | 'Microsoft Teams';
  weeklyAvailability: string;
  accountHolderName: string;
  payoutMode: 'free_only' | 'paid_kyc_pending';
  agreedTerms: boolean;
  status: ApplicationStatus;
  submittedAt: string | null;
  reviewerNote: string;
  verifiedBadges: MentorBadgeId[];
  updatedAt: string;
};

export type MentorshipBookingRecord = {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorUsername: string;
  serviceId: string;
  serviceTitle: string;
  category: MentorshipCategory;
  durationMinutes: number;
  priceMinor: number;
  commissionRatePct: number;
  commissionMinor: number;
  mentorEarningsMinor: number;
  currency: 'INR';
  scheduledSlot: string;
  meetingPlatform: string;
  studentName: string;
  studentNotes: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  payoutStatus: PayoutStatus;
  reviewRating?: number;
  reviewComment?: string;
  createdAt: string;
  updatedAt: string;
};

export const SLA_HOURS = 48;
export const DEFAULT_COMMISSION_PCT = 10;

export function formatInrFromMinor(priceMinor: number): string {
  if (priceMinor <= 0) { return 'Free'; }
  const rupees = priceMinor / 100;
  return `₹${Number.isInteger(rupees) ? rupees.toLocaleString('en-IN') : rupees.toFixed(2)}`;
}

export function calcCommission(priceMinor: number, ratePct = DEFAULT_COMMISSION_PCT) {
  const safePrice = Math.max(0, Math.round(priceMinor));
  const safeRate = Math.max(0, Math.min(30, ratePct));
  const commissionMinor = safePrice === 0 ? 0 : Math.round((safePrice * safeRate) / 100);
  const mentorEarningsMinor = safePrice - commissionMinor;
  return { priceMinor: safePrice, commissionRatePct: safeRate, commissionMinor, mentorEarningsMinor };
}

export function slaInfo(submittedAt: string | null) {
  if (!submittedAt) { return { state: 'draft' as const, hoursElapsed: 0, hoursRemaining: SLA_HOURS, label: 'Not submitted yet' }; }
  const elapsedMs = Math.max(0, Date.now() - new Date(submittedAt).getTime());
  const hoursElapsed = Math.floor(elapsedMs / 3_600_000);
  const hoursRemaining = Math.max(0, SLA_HOURS - hoursElapsed);
  if (hoursElapsed >= SLA_HOURS) {
    return { state: 'escalate' as const, hoursElapsed, hoursRemaining: 0, label: `Overdue (${hoursElapsed}h) · Escalate` };
  }
  if (hoursElapsed >= 36) {
    return { state: 'reminder' as const, hoursElapsed, hoursRemaining, label: `${hoursRemaining}h left · Reminder` };
  }
  return { state: 'on_track' as const, hoursElapsed, hoursRemaining, label: `${hoursRemaining}h left in 48h SLA` };
}

export const SEEDED_MENTORS: PublicMentor[] = [
  {
    id: 'm1',
    username: 'neha-kapoor',
    name: 'Neha Kapoor',
    headline: 'Staff Software Engineer · AI Systems & Campus Hiring',
    designation: 'Staff Software Engineer',
    organization: 'Google India',
    yearsExperience: 9,
    experienceBand: 'experienced',
    industry: 'Artificial intelligence',
    bio: 'Led hiring panels for 300+ SDE and ML internships. I help students sharpen resumes, crack system design rounds, and build clear career roadmaps.',
    education: [{ degree: 'MTech', institution: 'IIIT Hyderabad', year: '2017', specialization: 'Machine Learning' }],
    certifications: [{ name: 'Google Cloud Professional ML Engineer', authority: 'Google Cloud', credentialUrl: 'https://cloud.google.com/certification' }],
    expertise: ['AI', 'Python', 'System Design', 'ATS Resumes', 'Coding Interviews'],
    categories: ['CV review', 'Interview prep', 'Career guidance'],
    languages: ['English', 'Hindi'],
    city: 'Bengaluru',
    country: 'India',
    timezone: 'Asia/Kolkata',
    rating: 4.9,
    reviewCount: 64,
    completedSessions: 212,
    mentorshipHours: 168,
    nextAvailable: 'Today, 6:30 PM IST',
    availabilityBucket: 'today',
    badges: ['syllabus_verified', 'identity_verified', 'employment_verified', 'education_verified', 'top_rated', 'industry_expert'],
    meetingPlatform: 'Google Meet',
    services: [
      {
        id: 's1-1', mentorId: 'm1', category: 'Career guidance', title: 'Quick career consultation',
        description: '15-minute clarity call covering role targeting and prep priorities.', durationMinutes: 15, priceMinor: 0, currency: 'INR',
        preparationRequirements: 'Bring 2 specific questions.', expectedOutcomes: 'Clear 30-day action plan.', language: 'English', cancellationPolicy: 'Free cancel up to 6h prior.', isActive: true,
      },
      {
        id: 's1-2', mentorId: 'm1', category: 'CV review', title: 'ATS & impact resume review',
        description: 'Line-by-line review focused on measurable bullets and recruiter scanability.', durationMinutes: 30, priceMinor: 29900, currency: 'INR',
        preparationRequirements: 'Upload latest PDF resume.', expectedOutcomes: 'Annotated feedback + rewritten summary.', language: 'English', cancellationPolicy: 'Full refund up to 12h prior.', isActive: true,
      },
      {
        id: 's1-3', mentorId: 'm1', category: 'Interview prep', title: 'Mock technical & system design interview',
        description: 'Full 60-minute simulation with structured rubric and follow-up plan.', durationMinutes: 60, priceMinor: 69900, currency: 'INR',
        preparationRequirements: 'Target role and preferred language.', expectedOutcomes: 'Scored rubric + improvement roadmap.', language: 'English', cancellationPolicy: 'Full refund up to 24h prior.', isActive: true,
      },
    ],
    reviews: [
      { id: 'rv1', studentName: 'Rohan M.', rating: 5, comment: 'Helped rewrite my project bullets and I cleared two shortlists the same week.', createdAt: '2026-11-18' },
      { id: 'rv2', studentName: 'Keerthi P.', rating: 5, comment: 'Honest, practical mock interview feedback with exact gaps to fix.', createdAt: '2026-11-10' },
    ],
  },
  {
    id: 'm2',
    username: 'rahul-menon',
    name: 'Rahul Menon',
    headline: 'Senior Talent Partner · Campus Placements & HR Rounds',
    designation: 'Senior HR Partner',
    organization: 'TCS',
    yearsExperience: 7,
    experienceBand: 'experienced',
    industry: 'Human resources',
    bio: 'Managed university hiring drives across 40+ engineering campuses. I coach students on HR rounds, placement strategy, and salary/offer evaluation.',
    education: [{ degree: 'MBA', institution: 'XLRI Jamshedpur', year: '2019', specialization: 'Human Resources' }],
    certifications: [{ name: 'SHRM Certified Professional', authority: 'SHRM' }],
    expertise: ['Campus Placements', 'HR Interviews', 'Behavioural', 'LinkedIn', 'Offer Strategy'],
    categories: ['Placement support', 'CV review', 'Interview prep'],
    languages: ['English', 'Telugu', 'Hindi'],
    city: 'Hyderabad',
    country: 'India',
    timezone: 'Asia/Kolkata',
    rating: 4.8,
    reviewCount: 51,
    completedSessions: 168,
    mentorshipHours: 120,
    nextAvailable: 'Tomorrow, 11:00 AM IST',
    availabilityBucket: 'tomorrow',
    badges: ['syllabus_verified', 'identity_verified', 'employment_verified', 'top_rated', 'experienced_mentor'],
    meetingPlatform: 'Microsoft Teams',
    services: [
      {
        id: 's2-1', mentorId: 'm2', category: 'Placement support', title: 'Campus placement strategy',
        description: 'Plan your drive timeline, company tier list, and aptitude + HR prep.', durationMinutes: 45, priceMinor: 39900, currency: 'INR',
        preparationRequirements: 'Current CGPA, branch, and target companies.', expectedOutcomes: 'Personalized placement calendar.', language: 'English / Telugu', cancellationPolicy: 'Full refund up to 12h prior.', isActive: true,
      },
      {
        id: 's2-2', mentorId: 'm2', category: 'Interview prep', title: 'HR & behavioural mock interview',
        description: 'Practice STAR answers for common recruiter and culture-fit questions.', durationMinutes: 30, priceMinor: 19900, currency: 'INR',
        preparationRequirements: 'Resume + 2 recent project stories.', expectedOutcomes: 'Actionable feedback on clarity and confidence.', language: 'English / Hindi', cancellationPolicy: 'Free cancel up to 6h prior.', isActive: true,
      },
    ],
    reviews: [
      { id: 'rv3', studentName: 'Harsha V.', rating: 5, comment: 'Explained exactly what HR looks for during final rounds. Super calm mentor.', createdAt: '2026-11-15' },
    ],
  },
  {
    id: 'm3',
    username: 'arjun-nair',
    name: 'Arjun Nair',
    headline: 'VLSI Design Engineer · ECE, Embedded & FPGA Careers',
    designation: 'Senior RTL Design Engineer',
    organization: 'Qualcomm',
    yearsExperience: 6,
    experienceBand: 'experienced',
    industry: 'VLSI',
    bio: 'Specialized in Verilog, SystemVerilog, and SoC verification. Helping ECE, EEE, and embedded engineering students transition into core semiconductor roles.',
    education: [{ degree: 'BTech', institution: 'NIT Trichy', year: '2020', specialization: 'Electronics & Communication' }],
    certifications: [{ name: 'Arm Accredited Engineer', authority: 'Arm' }],
    expertise: ['VLSI', 'FPGA and CPLD', 'Embedded Systems', 'Verilog', 'Core ECE'],
    categories: ['Career guidance', 'Interview prep', 'CV review'],
    languages: ['English', 'Telugu', 'Tamil'],
    city: 'Chennai',
    country: 'India',
    timezone: 'Asia/Kolkata',
    rating: 4.9,
    reviewCount: 38,
    completedSessions: 114,
    mentorshipHours: 96,
    nextAvailable: 'Today, 8:00 PM IST',
    availabilityBucket: 'today',
    badges: ['syllabus_verified', 'identity_verified', 'employment_verified', 'alumni_mentor', 'certification_verified'],
    meetingPlatform: 'Zoom',
    services: [
      {
        id: 's3-1', mentorId: 'm3', category: 'Career guidance', title: 'Core ECE & VLSI roadmap',
        description: 'Step-by-step guidance from college coursework to semiconductor internships.', durationMinutes: 30, priceMinor: 0, currency: 'INR',
        preparationRequirements: 'Current semester and interest area.', expectedOutcomes: 'Recommended labs, projects & tools.', language: 'English', cancellationPolicy: 'Free cancel anytime.', isActive: true,
      },
      {
        id: 's3-2', mentorId: 'm3', category: 'Interview prep', title: 'RTL & digital design mock round',
        description: 'Realistic core electronics interview covering timing, FSMs, and Verilog.', durationMinutes: 60, priceMinor: 49900, currency: 'INR',
        preparationRequirements: 'Share resume & favorite digital project.', expectedOutcomes: 'Detailed technical scorecard.', language: 'English', cancellationPolicy: 'Full refund up to 12h prior.', isActive: true,
      },
    ],
    reviews: [
      { id: 'rv4', studentName: 'Pranav S.', rating: 5, comment: 'Rare to find verified core VLSI mentors who give such practical RTL tips.', createdAt: '2026-11-12' },
    ],
  },
  {
    id: 'm4',
    username: 'meera-iyer',
    name: 'Dr. Meera Iyer',
    headline: 'Higher Education & Product Management Career Coach',
    designation: 'Placement Dean & Career Advisor',
    organization: 'IIT Madras Research Park',
    yearsExperience: 12,
    experienceBand: 'experienced',
    industry: 'Higher education',
    bio: 'Advised 1,000+ students on MS/MBA admits, fellowships, consulting transitions, and building defensible product portfolios.',
    education: [{ degree: 'PhD', institution: 'IIT Madras', year: '2014', specialization: 'Management Studies' }],
    certifications: [],
    expertise: ['Higher Education', 'Product Management', 'Consulting', 'SOP Review', 'Roadmaps'],
    categories: ['Career guidance', 'CV review', 'Placement support'],
    languages: ['English', 'Hindi'],
    city: 'Chennai',
    country: 'India',
    timezone: 'Asia/Kolkata',
    rating: 4.9,
    reviewCount: 79,
    completedSessions: 305,
    mentorshipHours: 280,
    nextAvailable: 'This Friday, 5:00 PM IST',
    availabilityBucket: 'this_week',
    badges: ['syllabus_verified', 'identity_verified', 'education_verified', 'top_rated', 'experienced_mentor', 'industry_expert'],
    meetingPlatform: 'Google Meet',
    services: [
      {
        id: 's4-1', mentorId: 'm4', category: 'Career guidance', title: 'Career roadmap consultation',
        description: 'Deep-dive 60-minute planning across jobs, higher studies, and pivots.', durationMinutes: 60, priceMinor: 99900, currency: 'INR',
        preparationRequirements: 'Goals note + resume.', expectedOutcomes: '12-month career blueprint.', language: 'English', cancellationPolicy: 'Full refund up to 24h prior.', isActive: true,
      },
      {
        id: 's4-2', mentorId: 'm4', category: 'CV review', title: 'Academic CV / SOP review',
        description: 'Targeted edits for MS, MBA, and research fellowship applications.', durationMinutes: 30, priceMinor: 0, currency: 'INR',
        preparationRequirements: 'Draft SOP or CV link.', expectedOutcomes: 'Priority revision checklist.', language: 'English', cancellationPolicy: 'Free cancel up to 6h prior.', isActive: true,
      },
    ],
    reviews: [
      { id: 'rv5', studentName: 'Divya N.', rating: 5, comment: 'Turned my vague goals into a concrete 6-month plan.', createdAt: '2026-11-08' },
    ],
  },
];

export const SEEDED_APPLICATIONS: MentorApplicationRecord[] = [
  {
    id: 'app-101',
    applicantName: 'Karthik Varma',
    displayName: 'Karthik Varma',
    email: 'karthik.varma@example.com',
    phone: '+91 98XXXXXX12',
    country: 'India',
    city: 'Hyderabad',
    timezone: 'Asia/Kolkata',
    languages: ['English', 'Telugu'],
    headline: 'Senior Cloud Engineer · AWS & Kubernetes',
    designation: 'Senior Cloud Engineer',
    organization: 'Microsoft India',
    employmentType: 'Full-time',
    yearsExperience: 6,
    industry: 'Cloud computing',
    bio: 'Building multi-region Azure/Kubernetes platforms and mentoring final-year students on cloud certifications and DevOps interviews.',
    expertise: ['Cloud', 'Kubernetes', 'Docker', 'AWS', 'DevOps'],
    linkedinUrl: 'https://linkedin.com',
    githubUrl: 'https://github.com',
    portfolioUrl: '',
    highestQualification: 'BTech',
    institution: 'JNTU Hyderabad',
    specialization: 'Computer Science',
    graduationYear: '2020',
    certifications: 'AWS Solutions Architect Associate',
    verificationType: 'Employment certificate & work email',
    evidenceSummary: 'Work email verified; private doc stored in R2 object storage.',
    categories: ['Interview prep', 'Career guidance'],
    sampleServiceTitle: 'Cloud & DevOps mock interview',
    sampleServiceDuration: 45,
    sampleServicePriceInr: 499,
    meetingPlatform: 'Google Meet',
    weeklyAvailability: 'Sat–Sun, 10 AM – 2 PM IST',
    accountHolderName: 'Karthik Varma',
    payoutMode: 'paid_kyc_pending',
    agreedTerms: true,
    status: 'under_review',
    submittedAt: new Date(Date.now() - 28 * 3_600_000).toISOString(),
    reviewerNote: '',
    verifiedBadges: ['identity_verified', 'employment_verified'],
    updatedAt: new Date(Date.now() - 12 * 3_600_000).toISOString(),
  },
  {
    id: 'app-102',
    applicantName: 'Sneha Reddy',
    displayName: 'Sneha Reddy',
    email: 'sneha.reddy@example.com',
    phone: '+91 97XXXXXX44',
    country: 'India',
    city: 'Bengaluru',
    timezone: 'Asia/Kolkata',
    languages: ['English', 'Hindi', 'Telugu'],
    headline: 'Product Manager · FinTech & Campus Case Prep',
    designation: 'Product Manager',
    organization: 'Razorpay',
    employmentType: 'Full-time',
    yearsExperience: 4,
    industry: 'Product management',
    bio: 'I mentor students preparing for APM roles, product teardowns, and campus case study competitions.',
    expertise: ['Product Management', 'SQL', 'Case Studies', 'Resume Review'],
    linkedinUrl: 'https://linkedin.com',
    githubUrl: '',
    portfolioUrl: '',
    highestQualification: 'MBA',
    institution: 'IIM Bangalore',
    specialization: 'Strategy & Product',
    graduationYear: '2022',
    certifications: 'Product School PMC',
    verificationType: 'Alumni & employment verification',
    evidenceSummary: 'Degree & employment docs uploaded (private storage).',
    categories: ['CV review', 'Placement support'],
    sampleServiceTitle: 'APM case prep & CV teardown',
    sampleServiceDuration: 30,
    sampleServicePriceInr: 399,
    meetingPlatform: 'Zoom',
    weeklyAvailability: 'Tue & Thu, 7 PM – 9 PM IST',
    accountHolderName: 'Sneha Reddy',
    payoutMode: 'paid_kyc_pending',
    agreedTerms: true,
    status: 'submitted',
    submittedAt: new Date(Date.now() - 41 * 3_600_000).toISOString(),
    reviewerNote: '',
    verifiedBadges: [],
    updatedAt: new Date(Date.now() - 41 * 3_600_000).toISOString(),
  },
];
