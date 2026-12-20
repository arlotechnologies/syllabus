'use client';

import { ArrowRight, Award, Bell, Bookmark, BookmarkCheck, BookOpen, Briefcase, Building2, Calendar, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Code2, Compass, Cpu, FileCheck, Globe, GraduationCap, Info, Layers, MapPin, Megaphone, Palette, Rocket, Search, Send, ShieldCheck, SlidersHorizontal, Sparkles, Star, Target, TrendingUp, User, Users, X, Zap } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { EngineInternship } from '@/app/api/internships/route';
import { api } from '@/lib/api';
import { useSession } from '@/lib/auth';
import { onTableChange, useSynced } from '@/lib/sync';
import { Avatar, Btn, Card, cx } from './ui';

// ── Types ──────────────────────────────────────────────────────────────────
export interface Internship {
  id: string;
  title: string;
  company: string;
  companyLogoType: 'google' | 'swiggy' | 'microsoft' | 'razorpay' | 'atlassian' | 'ario' | 'flipkart' | 'zomato' | 'uber';
  location: string;
  workMode: 'Remote' | 'On-site' | 'Hybrid';
  duration: string;
  stipend: string;
  stipendNum: number;
  domain: string;
  tags: string[];
  openings: number;
  deadline: string;
  applicants: number;
  featured?: boolean;
  ppoRate?: string;
  description: string;
  responsibilities: string[];
  skills: string[];
  perks: string[];
}

// ── Verified Internship Dataset ──────────────────────────────────────────
const INTERNSHIPS: Internship[] = [
  {
    id: 'int-1',
    title: 'AI/ML Intern',
    company: 'Ario Technologies',
    companyLogoType: 'ario',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    duration: '3-6 Months',
    stipend: '₹35,000 / mo',
    stipendNum: 35000,
    domain: 'AI & ML',
    tags: ['PyTorch', 'LLMs', 'Python', 'FastAPI'],
    openings: 4,
    deadline: '5 Days Left',
    applicants: 148,
    featured: true,
    ppoRate: '80%',
    description: 'Work with the applied AI research team to build and benchmark domain-specific LLM fine-tuning pipelines, agentic workflows, and multimodal vector embeddings for enterprise search.',
    responsibilities: [
      'Train, fine-tune, and evaluate open-weight LLMs (Llama 3, Mistral, Gemma) on customized corpora.',
      'Construct high-throughput retrieval augmented generation (RAG) pipelines using Milvus and pgvector.',
      'Deploy containerized inferencing endpoints on GPU clusters with vLLM and Triton.',
    ],
    skills: ['Python', 'PyTorch', 'Hugging Face', 'Vector DB', 'FastAPI'],
    perks: ['Flexible Hours', 'Pre-Placement Offer (PPO)', 'GPU Compute Credits', 'Direct CTO Mentorship'],
  },
  {
    id: 'int-2',
    title: 'Software Engineering Intern',
    company: 'Google',
    companyLogoType: 'google',
    location: 'Bengaluru / Hyderabad',
    workMode: 'Hybrid',
    duration: '6 Months',
    stipend: '₹1,10,000 / mo',
    stipendNum: 110000,
    domain: 'Software Development',
    tags: ['Distributed Systems', 'C++', 'Java', 'Cloud'],
    openings: 12,
    deadline: 'Closing Soon',
    applicants: 890,
    featured: true,
    ppoRate: '92%',
    description: 'Join core infrastructure engineering teams working on high-throughput backend services, search indexing pipelines, and real-time cloud virtualization powering billions of daily queries.',
    responsibilities: [
      'Architect resilient microservices and distributed storage layers using modern C++ and Java.',
      'Collaborate with Senior Staff Engineers on algorithmic optimization and latency reduction.',
      'Write exhaustive unit, fuzzing, and end-to-end integration tests for mission-critical software.',
    ],
    skills: ['Data Structures', 'Algorithms', 'Java / C++', 'System Design', 'Linux'],
    perks: ['Gourmet Cafeteria', 'Premium Health Insurance', 'Hardware Budget', 'High-Probability PPO Track'],
  },
  {
    id: 'int-3',
    title: 'Data Analytics Intern',
    company: 'Swiggy',
    companyLogoType: 'swiggy',
    location: 'Bengaluru',
    workMode: 'On-site',
    duration: '3 Months',
    stipend: '₹45,000 / mo',
    stipendNum: 45000,
    domain: 'Data Science',
    tags: ['SQL', 'Tableau', 'Python', 'Forecasting'],
    openings: 6,
    deadline: '8 Days Left',
    applicants: 312,
    ppoRate: '75%',
    description: 'Analyze hyper-local demand forecasting models, delivery fleet telemetry, and customer retention metrics across top metropolitan cohorts to directly influence platform dispatch logic.',
    responsibilities: [
      'Query and aggregate petabyte-scale food delivery and Instamart telemetry data using BigQuery and Snowflake.',
      'Build executive dashboards in Tableau tracking conversion funnels, rider wait times, and surge efficiency.',
      'Conduct statistical A/B testing on promotional pricing models and delivery fee elasticity.',
    ],
    skills: ['SQL', 'Python', 'Power BI / Tableau', 'Statistics', 'Pandas'],
    perks: ['Swiggy One VIP Access', 'Daily Lunch Allowance', 'Certificate of Excellence', 'Fast-Track PPO'],
  },
  {
    id: 'int-4',
    title: 'Backend Engineering Intern',
    company: 'Razorpay',
    companyLogoType: 'razorpay',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    duration: '6 Months',
    stipend: '₹60,000 / mo',
    stipendNum: 60000,
    domain: 'Software Development',
    tags: ['Go', 'Kafka', 'Redis', 'FinTech'],
    openings: 8,
    deadline: '10 Days Left',
    applicants: 425,
    featured: true,
    ppoRate: '88%',
    description: 'Architect and scale merchant checkout APIs, payment gateway webhooks, and idempotent banking ledger services processing over $100 Billion in annual transactional volume.',
    responsibilities: [
      'Implement fault-tolerant payment routing algorithms in Go and Kotlin with sub-second SLA.',
      'Optimize Redis distributed caching and Kafka event streams to handle flash sale traffic bursts.',
      'Collaborate with compliance and security teams to implement PCI-DSS Level 1 tokenization.',
    ],
    skills: ['Go / Java', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL'],
    perks: ['WFH Setup Allowance ₹30k', 'Flexible Leave Policy', 'Book Reimbursement', 'Mentorship Program'],
  },
  {
    id: 'int-5',
    title: 'Cloud & DevOps Intern',
    company: 'Microsoft',
    companyLogoType: 'microsoft',
    location: 'Hyderabad',
    workMode: 'Hybrid',
    duration: '6 Months',
    stipend: '₹85,000 / mo',
    stipendNum: 85000,
    domain: 'Core Engineering',
    tags: ['Azure', 'Kubernetes', 'Docker', 'Terraform'],
    openings: 5,
    deadline: '14 Days Left',
    applicants: 540,
    ppoRate: '90%',
    description: 'Design CI/CD automation pipelines, orchestrate Kubernetes multi-region clusters, and optimize cloud infrastructure security policies for Microsoft Azure cloud developer services.',
    responsibilities: [
      'Automate infrastructure provisioning using Terraform and Azure Resource Manager (ARM).',
      'Construct automated GitHub Actions workflows for container image scanning and canary deployments.',
      'Implement Prometheus and Grafana telemetry dashboards monitoring cluster node health.',
    ],
    skills: ['Docker', 'Kubernetes', 'Terraform', 'Azure / AWS', 'Python'],
    perks: ['Surface Pro Laptop', 'Commute Shuttle Service', 'Azure Certification Vouchers', 'Full Health Cover'],
  },
  {
    id: 'int-6',
    title: 'UI/UX Product Design Intern',
    company: 'Atlassian',
    companyLogoType: 'atlassian',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    duration: '4 Months',
    stipend: '₹75,000 / mo',
    stipendNum: 75000,
    domain: 'Design & UI/UX',
    tags: ['Figma', 'Design Systems', 'User Research', 'Jira'],
    openings: 3,
    deadline: '7 Days Left',
    applicants: 280,
    ppoRate: '85%',
    description: 'Work alongside lead product designers to craft design system tokens, accessible interaction specs, and usability test suites for millions of Jira, Confluence, and Trello users globally.',
    responsibilities: [
      'Design high-fidelity interactive prototypes and design system component tokens in Figma.',
      'Facilitate moderated remote user research sessions and synthesize usability heuristic scorecards.',
      'Partner closely with front-end React engineers to verify design fidelity in production builds.',
    ],
    skills: ['Figma', 'Prototyping', 'Design Systems', 'Wireframing', 'UX Research'],
    perks: ['Remote Work Stipend', 'Ergonomic Chair & Monitor', 'Global Design Guild Mentorship', 'PPO Track'],
  },
  {
    id: 'int-7',
    title: 'Growth Marketing & Analytics Intern',
    company: 'Flipkart',
    companyLogoType: 'flipkart',
    location: 'Bengaluru',
    workMode: 'On-site',
    duration: '3 Months',
    stipend: '₹40,000 / mo',
    stipendNum: 40000,
    domain: 'Marketing',
    tags: ['SEO', 'Growth', 'Google Analytics', 'SQL'],
    openings: 5,
    deadline: '12 Days Left',
    applicants: 195,
    ppoRate: '70%',
    description: 'Drive user acquisition experiments, conversion rate optimization (CRO) on category landing pages, and automated lifecycle marketing campaigns for festive sales.',
    responsibilities: [
      'Set up multivariate landing page experiments to optimize Big Billion Days conversion funnels.',
      'Segment customer retention cohorts and trigger automated push/email personalized journeys.',
      'Analyze campaign ROAS, CAC, and attribution modeling across performance marketing channels.',
    ],
    skills: ['Google Analytics', 'Mixpanel', 'SQL', 'Performance Marketing', 'Copywriting'],
    perks: ['Flipkart Plus Black Tier', 'Discount Vouchers', 'Leadership Masterclasses', 'PPO Eligibility'],
  },
  {
    id: 'int-8',
    title: 'Mobile App Developer Intern (React Native / iOS)',
    company: 'Zomato',
    companyLogoType: 'zomato',
    location: 'Gurugram / Remote',
    workMode: 'Hybrid',
    duration: '4-6 Months',
    stipend: '₹55,000 / mo',
    stipendNum: 55000,
    domain: 'Software Development',
    tags: ['React Native', 'TypeScript', 'iOS', 'Android'],
    openings: 4,
    deadline: '9 Days Left',
    applicants: 360,
    ppoRate: '82%',
    description: 'Contribute to the flagship Zomato consumer mobile application. Optimize smooth 60fps animations, live rider geolocation tracking, and instant checkout flows.',
    responsibilities: [
      'Build responsive UI screens with React Native, Reanimated 3, and Skia graphics engine.',
      'Integrate native background location services and WebSocket connection heartbeats.',
      'Profile memory usage, reduce cold startup time, and prevent application main-thread lag.',
    ],
    skills: ['React Native', 'TypeScript', 'Redux / Zustand', 'iOS / Swift', 'REST APIs'],
    perks: ['Free Meal Credits Daily', 'Modern Mac Equipment', 'Hackathons with Cash Prizes', 'PPO Track'],
  },
  {
    id: 'int-9',
    title: 'Systems & Reliability Engineer Intern',
    company: 'Uber',
    companyLogoType: 'uber',
    location: 'Hyderabad / Bengaluru',
    workMode: 'Hybrid',
    duration: '6 Months',
    stipend: '₹1,00,000 / mo',
    stipendNum: 100000,
    domain: 'Core Engineering',
    tags: ['Distributed Systems', 'Golang', 'SRE', 'Linux'],
    openings: 3,
    deadline: '6 Days Left',
    applicants: 510,
    featured: true,
    ppoRate: '95%',
    description: 'Solve planet-scale reliability challenges across Uber real-time dispatch, geo-sharding, and dynamic pricing services operating with five-nines uptime.',
    responsibilities: [
      'Debug distributed concurrency bugs and optimize RPC connection pooling across service meshes.',
      'Build chaos testing experiments to validate automatic regional failovers during peak surge.',
      'Participate in on-call shadow rotations with Staff SRE engineers for critical infrastructure incidents.',
    ],
    skills: ['Golang', 'Linux Kernel Internals', 'Networking Protocols', 'Distributed Systems'],
    perks: ['Uber Rides Monthly Allowance', 'Ergonomic Tech Stipend', 'Direct Tier-1 PPO Offer'],
  },
];

// ── Domain Taxonomy ────────────────────────────────────────────────────────
const DOMAINS = [
  { id: 'swe', label: 'Software Development', icon: Code2, count: '480+ Roles', color: 'bg-indigo-50/80 border-indigo-200 text-indigo-700', iconBg: 'bg-indigo-600 text-white' },
  { id: 'ai', label: 'AI & ML', icon: Cpu, count: '290+ Roles', color: 'bg-rose-50/80 border-rose-200 text-rose-700', iconBg: 'bg-rose-600 text-white' },
  { id: 'data', label: 'Data Science', icon: TrendingUp, count: '210+ Roles', color: 'bg-cyan-50/80 border-cyan-200 text-cyan-700', iconBg: 'bg-cyan-600 text-white' },
  { id: 'design', label: 'Design & UI/UX', icon: Palette, count: '140+ Roles', color: 'bg-emerald-50/80 border-emerald-200 text-emerald-700', iconBg: 'bg-emerald-600 text-white' },
  { id: 'mktg', label: 'Marketing', icon: Megaphone, count: '110+ Roles', color: 'bg-blue-50/80 border-blue-200 text-blue-700', iconBg: 'bg-blue-600 text-white' },
  { id: 'core', label: 'Core Engineering', icon: Layers, count: '170+ Roles', color: 'bg-blue-50/80 border-blue-200 text-blue-700', iconBg: 'bg-blue-600 text-white' },
  { id: 'more', label: 'More Domains', icon: Sparkles, count: '300+ Roles', color: 'bg-purple-50/80 border-purple-200 text-purple-700', iconBg: 'bg-purple-600 text-white' },
];

// ── Company Logo Renderer ──────────────────────────────────────────────────
function CompanyLogo({ type, size = 'md' }: { type: Internship['companyLogoType']; size?: 'sm' | 'md' | 'lg' }) {
  const sz = size === 'lg' ? 'size-14 text-xl' : size === 'sm' ? 'size-9 text-xs' : 'size-11 text-sm';

  switch (type) {
    case 'google':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-xs font-bold', sz)}>
          <svg className="size-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z" />
          </svg>
        </span>
      );
    case 'swiggy':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fc8019] to-[#e26900] text-white shadow-xs font-bold', sz)}>
          <svg className="size-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .83-.67 1.5-1.5 1.5S10 17.33 10 16.5V11c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5.5zm1.5-7.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v3c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5V9z" />
          </svg>
        </span>
      );
    case 'microsoft':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-xs', sz)}>
          <div className="grid grid-cols-2 gap-1 size-5">
            <span className="bg-[#f25022] rounded-xs" />
            <span className="bg-[#7fba00] rounded-xs" />
            <span className="bg-[#00a4ef] rounded-xs" />
            <span className="bg-[#ffb900] rounded-xs" />
          </div>
        </span>
      );
    case 'razorpay':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0c2340] to-[#02042b] text-white shadow-xs font-black tracking-wider', sz)}>
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent font-extrabold text-base">R</span>
        </span>
      );
    case 'atlassian':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0052cc] to-[#172b4d] text-white shadow-xs', sz)}>
          <span className="font-bold text-white text-base tracking-tighter">▲▼</span>
        </span>
      );
    case 'flipkart':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-[#2874f0] text-blue-300 shadow-xs font-bold text-base', sz)}>
          🛍️
        </span>
      );
    case 'zomato':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#cb202d] to-[#e23744] text-white shadow-xs font-black italic text-base', sz)}>
          z
        </span>
      );
    case 'uber':
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-black text-white shadow-xs font-extrabold text-sm', sz)}>
          Uber
        </span>
      );
    case 'ario':
    default:
      return (
        <span className={cx('flex shrink-0 items-center justify-center rounded-2xl bg-black text-white shadow-xs font-extrabold', sz)}>
          A
        </span>
      );
  }
}

// ── Main Component ─────────────────────────────────────────────────────────
function toPortalItem(e: EngineInternship): Internship {
  return {
    id: e.id,
    title: e.title,
    company: e.company,
    companyLogoType: 'ario',
    location: e.location,
    workMode: e.workMode,
    duration: e.duration,
    stipend: e.stipend,
    stipendNum: e.stipendNum,
    domain: e.domain,
    tags: e.skills.slice(0, 4),
    openings: e.openings,
    deadline: e.deadline,
    applicants: 12,
    featured: e.source === 'campus',
    ppoRate: e.ppoRate,
    description: e.description || `${e.title} internship at ${e.company}.`,
    responsibilities: [
      `Collaborate with the ${e.company} team on production ${e.domain.toLowerCase()} deliverables.`,
      `Apply ${e.skills.slice(0, 3).join(', ') || 'core engineering skills'} across weekly sprint milestones.`,
    ],
    skills: e.skills.length ? e.skills : ['Problem Solving', 'Git'],
    perks: ['Certificate', 'Mentorship', e.ppoRate ? `${e.ppoRate} PPO Track` : 'Flexible Hours'],
  };
}

export default function InternshipPortal() {
  const router = useRouter();
  const { profile } = useSession();
  const [, setAtsTarget] = useSynced<{ role: string; jd: string }>('syllabus-ats-target', { role: '', jd: '' });
  const [liveItems, setLiveItems] = useState<Internship[]>([]);
  const [filterMode, setFilterMode] = useState<'All' | 'Remote' | 'On-site' | 'Hybrid'>('All');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [stipendFilter, setStipendFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useSynced<string[]>('syllabus-saved-internships', ['int-2', 'int-4']);
  const [appliedIds, setAppliedIds] = useSynced<string[]>('syllabus-applied-internships', []);
  const [alertModal, setAlertModal] = useState(false);
  const [postModal, setPostModal] = useState(false);
  const [postForm, setPostForm] = useState({ title: '', company: '', location: 'Remote', workMode: 'Remote' as 'Remote' | 'On-site' | 'Hybrid', duration: '3 Months', stipend: '₹30,000 / mo', stipendNum: '30000', domain: 'Software Development', skills: 'React, TypeScript, Node.js', description: '' });
  const [postMsg, setPostMsg] = useState('');
  const [posting, setPosting] = useState(false);
  const [activeInternship, setActiveInternship] = useState<Internship | null>(null);
  const [applicationSubmitted, setApplicationSubmitted] = useState<boolean>(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [alertFormDomain, setAlertFormDomain] = useState('All Technical Domains');
  const [alertSuccess, setAlertSuccess] = useState(false);

  const loadLiveInternships = useCallback(async () => {
    try {
      const res = await fetch('/api/internships', { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { internships?: EngineInternship[] };
      if (Array.isArray(data.internships)) {
        setLiveItems(data.internships.map(toPortalItem));
      }
    } catch { /* fallback to curated dataset */ }
  }, []);

  useEffect(() => {
    void loadLiveInternships();
    return onTableChange('internships', () => void loadLiveInternships());
  }, [loadLiveInternships]);

  const allInternships = useMemo(() => {
    const seen = new Set(liveItems.map((i) => i.id));
    return [...liveItems, ...INTERNSHIPS.filter((i) => !seen.has(i.id))];
  }, [liveItems]);

  // Carousel refs for smooth sliding
  const domainScrollRef = useRef<HTMLDivElement>(null);
  const internshipScrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollBy({ left: -340, behavior: 'smooth' });
    }
  };

  const scrollRight = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (ref.current) {
      ref.current.scrollBy({ left: 340, behavior: 'smooth' });
    }
  };

  const toggleSave = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const removing = savedIds.includes(id);
    setSavedIds((prev) => (removing ? prev.filter((x) => x !== id) : [...prev, id]));
    if (profile) {
      const item = allInternships.find((x) => x.id === id);
      if (removing) { void api.savedJobs.remove(id); }
      else if (item) { void api.savedJobs.add(id, { title: item.title, company: item.company, location: item.location, type: 'Internship', ctcLabel: item.stipend }); }
    }
  };

  const handleOpenApply = (internship: Internship) => {
    setActiveInternship(internship);
    setApplicationSubmitted(appliedIds.includes(internship.id));
  };

  const handleConfirmSubmit = () => {
    if (activeInternship && !appliedIds.includes(activeInternship.id)) {
      setAppliedIds((prev) => [...prev, activeInternship.id]);
      if (profile) {
        void api.applications.add({
          job_id: activeInternship.id,
          stage: 'applied',
          source: 'internship-portal',
          job_details: { title: activeInternship.title, company: activeInternship.company, location: activeInternship.location, type: 'Internship', ctcLabel: activeInternship.stipend },
        });
      }
    }
    setApplicationSubmitted(true);
  };

  const submitPostInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posting) { return; }
    setPosting(true); setPostMsg('');
    try {
      const res = await fetch('/api/internships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...postForm,
          stipendNum: Number(postForm.stipendNum) || 25000,
          skills: postForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setPostMsg(data.error ?? 'Sign in as a Recruiter or Placement Officer to publish to the shared database.');
        setPosting(false);
        return;
      }
      setPostModal(false);
      setPostForm({ title: '', company: '', location: 'Remote', workMode: 'Remote', duration: '3 Months', stipend: '₹30,000 / mo', stipendNum: '30000', domain: 'Software Development', skills: 'React, TypeScript, Node.js', description: '' });
      await loadLiveInternships();
    } catch {
      setPostMsg('Network error while publishing.');
    } finally {
      setPosting(false);
    }
  };

  const filteredList = useMemo(() => {
    return allInternships.filter(item => {
      if (filterMode !== 'All' && item.workMode !== filterMode) {return false;}
      if (selectedDomain !== 'all' && item.domain !== selectedDomain) {return false;}
      if (stipendFilter > 0 && item.stipendNum < stipendFilter) {return false;}
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesCompany = item.company.toLowerCase().includes(q);
        const matchesSkills = item.skills.some(s => s.toLowerCase().includes(q));
        const matchesTags = item.tags.some(t => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesCompany && !matchesSkills && !matchesTags) {return false;}
      }
      return true;
    });
  }, [allInternships, filterMode, selectedDomain, stipendFilter, searchQuery]);


  return (
    <div className="space-y-7 pb-12">
      {/* ── 1. Top Header Navigation Sub-Bar (Faithful to Image Reference) ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stroke-4 bg-white px-6 py-3.5 shadow-sm transition-all hover:shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/student" className="flex items-center gap-2 group">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 via-primary-500 to-violet-500 text-white shadow-md shadow-primary-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="size-5" />
            </span>
            <div>
              <span className="font-extrabold text-secondary text-base tracking-tight block leading-tight">Syllabus India</span>
              <span className="text-[10px] text-secondary/50 font-medium">Campus Placement Network</span>
            </div>
          </Link>
          <div className="h-6 w-px bg-stroke-4 mx-1 hidden sm:block" />
          <span className="rounded-full bg-primary-50 px-3.5 py-1 text-xs font-bold text-primary-700 border border-primary-200/80 shadow-2xs inline-flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Internship Portal
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="hidden lg:flex items-center gap-1 text-xs">
          <Link
            href="/dashboard/student"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-secondary/70 hover:text-secondary hover:bg-slate-100 transition-colors"
          >
            <BookOpen className="size-4 text-secondary/60" /> Home
          </Link>
          <span className="flex items-center gap-1.5 rounded-full bg-primary-50 px-4 py-2 font-bold text-primary-700 shadow-2xs border border-primary-200/70">
            <Briefcase className="size-4 text-primary-600" /> Internships
          </span>
          <Link
            href="/dashboard/student/jobs"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-secondary/70 hover:text-secondary hover:bg-slate-100 transition-colors"
          >
            <Building2 className="size-4 text-secondary/60" /> Companies
          </Link>
          <Link
            href="/dashboard/student/courses"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-secondary/70 hover:text-secondary hover:bg-slate-100 transition-colors"
          >
            <Layers className="size-4 text-secondary/60" /> Resources
          </Link>
          <Link
            href="/about"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 font-medium text-secondary/70 hover:text-secondary hover:bg-slate-100 transition-colors"
          >
            <Info className="size-4 text-secondary/60" /> About
          </Link>
          {(!profile || ['recruiter', 'placement-officer', 'hr', 'admin'].includes(profile.role)) && (
            <button
              type="button"
              onClick={() => { setPostMsg(''); setPostModal(true); }}
              className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-3.5 py-1.5 font-semibold text-white shadow-sm hover:from-[#1d4ed8] hover:to-[#1e40af]"
            >
              + Post Internship
            </button>
          )}
        </div>

        {/* User Right Profile & Alert Trigger */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAlertModal(true)}
            className="relative flex size-10 items-center justify-center rounded-full border border-stroke-4 bg-slate-50/70 p-2 text-secondary/70 hover:bg-primary-50 hover:text-primary-600 transition-all hover:scale-105 cursor-pointer shadow-2xs"
            title="Notification Alerts"
          >
            <Bell className="size-4.5" />
            <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-primary-600 ring-2 ring-white animate-ping" />
            <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-primary-600 ring-2 ring-white" />
          </button>

          <Link
            href="/dashboard/student/profile"
            className="flex items-center gap-2.5 rounded-full border border-stroke-4 bg-slate-50/90 pl-1.5 pr-3 py-1 hover:border-primary-300 hover:bg-primary-50/40 transition-all shadow-2xs"
          >
            <Avatar name="Arjun Mehta" size="sm" />
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-secondary block leading-tight">Arjun M.</span>
              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="size-1 rounded-full bg-emerald-500" /> 94% ATS Match
              </span>
            </div>
          </Link>
        </div>
      </div>

      {/* ── 2. Main Hero Layout (Left 68% + Right 32% - Reference Image) ── */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left Hero Card */}
        <div className="lg:col-span-8 rounded-4xl border border-primary-200/70 bg-gradient-to-br from-[#faf9ff] via-[#ffffff] to-[#f4f0ff] p-7 sm:p-9 shadow-[0_10px_35px_-15px_rgba(134,79,254,0.18)] relative overflow-hidden">
          {/* Ambient Lighting & Backdrop Glow */}
          <div className="absolute -top-24 -right-24 size-80 rounded-full bg-primary-300/30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 size-72 rounded-full bg-violet-200/40 blur-3xl pointer-events-none" />

          <div className="grid gap-8 md:grid-cols-12 items-center relative z-10">
            <div className="space-y-4 md:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-primary-700 border border-primary-200 shadow-xs">
                <Zap className="size-3.5 text-primary-600 fill-primary-600" />
                <span>Internship Portal</span>
                <span className="text-secondary/30">•</span>
                <span className="text-emerald-700 font-semibold">100% Verified Stipends</span>
              </div>

              <h1 className="text-heading-4 sm:text-heading-3 lg:text-[34px] font-extrabold text-secondary leading-[1.2] tracking-tight">
                Discover Internships that{' '}
                <span className="bg-gradient-to-r from-primary-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  Build Your Career
                </span>
              </h1>

              <p className="text-tagline-2 text-secondary/75 leading-relaxed max-w-lg">
                Explore verified internship opportunities, gain real-world experience, and boost your career with Syllabus India.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => internshipScrollRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-primary-600 to-violet-600 px-7 py-3.5 text-tagline-2 font-bold text-white shadow-[0_10px_25px_-8px_rgba(134,79,254,.8)] hover:shadow-[0_15px_30px_-5px_rgba(134,79,254,.9)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                >
                  <Search className="size-4.5" />
                  <span>Explore Internships</span>
                  <ArrowRight className="size-4.5" />
                </button>

                <Link
                  href="/dashboard/student/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-stroke-3 bg-white/90 backdrop-blur-md px-5 py-3.5 text-tagline-2 font-semibold text-secondary hover:border-primary-400 hover:bg-primary-50/70 hover:text-primary-700 transition-all shadow-xs cursor-pointer"
                >
                  <User className="size-4 text-primary-600" />
                  <span>Create Profile</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="flex items-center gap-5 pt-3 text-[11px] font-semibold text-secondary/60">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <ShieldCheck className="size-4 text-emerald-600" /> Direct PPO Tracks
                </span>
                <span className="flex items-center gap-1.5 text-primary-700">
                  <Star className="size-4 text-blue-500 fill-blue-500" /> 4.8/5 Student Rating
                </span>
                <span className="flex items-center gap-1.5 text-indigo-700">
                  <FileCheck className="size-4 text-indigo-600" /> College Credit Verified
                </span>
              </div>
            </div>

            {/* Right Mockup Graphic Banner (Pixel Perfect with Reference Image) */}
            <div className="md:col-span-5 flex justify-center relative">
              <div className="relative w-full max-w-[320px] rounded-3xl overflow-hidden border border-primary-200/90 shadow-[0_20px_45px_-15px_rgba(100,50,220,0.25)] bg-white p-2.5 group">
                <div className="overflow-hidden rounded-2xl relative">
                  <Image
                    src="/images/dashboard/internship-portal-hero.png"
                    alt="Syllabus India Internship Portal Hero Mockup"
                    width={380}
                    height={260}
                    className="w-full h-auto object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500"
                    priority
                  />
                  {/* Subtle Floating Verified Pill on Mockup */}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold text-primary-700 shadow-sm border border-primary-200 flex items-center gap-1">
                    <Sparkles className="size-3 text-primary-600 fill-primary-600" /> Live Admissions
                  </div>
                </div>

                <div className="mt-3 px-1 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-bold text-xs text-secondary">
                    <span>Syllabus India Partner Portal</span>
                    <CheckCircle2 className="size-3.5 text-emerald-600 fill-emerald-100" />
                  </div>
                  <p className="text-[11px] text-secondary/65 mt-0.5">350+ Enterprise Recruiters Actively Hiring</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column (3 Cards matching Image Reference) */}
        <div className="space-y-4 lg:col-span-4">
          {/* 1. Get Notified for New Internships Card (Gradient Violet) */}
          <div className="rounded-4xl bg-gradient-to-br from-[#5b2be2] via-[#6d30f7] to-[#864ffe] p-6 text-white shadow-[0_12px_30px_-10px_rgba(109,48,247,0.45)] relative overflow-hidden group">
            {/* Background Decorative Flare */}
            <div className="absolute -top-10 -right-10 size-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 size-32 rounded-full bg-black/10 blur-xl pointer-events-none" />

            <div className="relative z-10 space-y-3">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md shadow-sm border border-white/20 group-hover:scale-110 transition-transform">
                <Rocket className="size-6 text-white" />
              </div>

              <h3 className="text-heading-6 font-bold leading-snug tracking-tight">
                Get Notified for New Internships
              </h3>

              <p className="text-tagline-3 text-white/85 leading-relaxed">
                Never miss an opportunity. Get instant updates tailored to your career preferences.
              </p>

              <button
                onClick={() => setAlertModal(true)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-extrabold text-[#5b2be2] shadow-md hover:bg-slate-50 hover:shadow-lg active:scale-98 transition-all w-full cursor-pointer"
              >
                <Bell className="size-4 text-[#5b2be2]" />
                <span>Set Alerts</span>
              </button>
            </div>
          </div>

          {/* 2. Quick Actions Card */}
          <Card className="p-5.5 hover:border-primary-300">
            <h4 className="font-extrabold text-secondary text-sm mb-3.5 flex items-center justify-between">
              <span>Quick Actions</span>
              <Compass className="size-4 text-primary-600" />
            </h4>
            <div className="divide-y divide-stroke-4">
              <Link
                href="/dashboard/student/profile"
                className="flex items-center justify-between py-3 text-tagline-2 text-secondary hover:text-primary-600 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8.5 items-center justify-center rounded-xl bg-primary-50 text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                    <User className="size-4" />
                  </span>
                  <div>
                    <span className="font-semibold text-xs block">Build / Update Profile</span>
                    <span className="text-[10px] text-secondary/50">Keep your resume ATS ready</span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-secondary/40 group-hover:translate-x-1 group-hover:text-primary-600 transition-all" />
              </Link>

              <Link
                href="/dashboard/student/applications"
                className="flex items-center justify-between py-3 text-tagline-2 text-secondary hover:text-primary-600 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8.5 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Briefcase className="size-4" />
                  </span>
                  <div>
                    <span className="font-semibold text-xs block">My Applications</span>
                    <span className="text-[10px] text-emerald-700 font-semibold">{appliedIds.length} Active Submissions</span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-secondary/40 group-hover:translate-x-1 group-hover:text-primary-600 transition-all" />
              </Link>

              <button
                onClick={() => setSavedDrawerOpen(true)}
                className="flex items-center justify-between py-3 text-tagline-2 text-secondary hover:text-primary-600 transition-colors group w-full text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8.5 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Bookmark className="size-4" />
                  </span>
                  <div>
                    <span className="font-semibold text-xs block">Saved Internships</span>
                    <span className="text-[10px] text-blue-700 font-semibold">{savedIds.length} Bookmarked</span>
                  </div>
                </div>
                <ChevronRight className="size-4 text-secondary/40 group-hover:translate-x-1 group-hover:text-primary-600 transition-all" />
              </button>
            </div>
          </Card>

          {/* 3. Announcements Card */}
          <Card className="p-5.5 hover:border-primary-300">
            <div className="flex items-center justify-between font-extrabold text-secondary text-sm mb-3.5">
              <span className="flex items-center gap-2">
                <Megaphone className="size-4 text-primary-600" />
                Announcements
              </span>
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-3 text-xs">
              <div className="rounded-2xl border border-primary-200/90 bg-gradient-to-r from-primary-50/70 to-violet-50/40 p-3.5 hover:border-primary-300 transition-colors">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-secondary">New batch of remote internships</p>
                  <span className="rounded-full bg-primary-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-2xs">
                    New
                  </span>
                </div>
                <p className="text-tagline-3 text-secondary/70 mt-1">
                  120+ Summer 2026 roles open across AI, Cloud, and Product.
                </p>
              </div>

              <div className="rounded-2xl border border-stroke-4 bg-slate-50/80 p-3.5 flex items-start gap-3 hover:border-primary-200 transition-colors">
                <span className="flex size-8 items-center justify-center rounded-xl bg-primary-100 text-primary-700 shrink-0 mt-0.5">
                  <Calendar className="size-4" />
                </span>
                <div>
                  <p className="font-bold text-secondary">Virtual Internship Drive</p>
                  <p className="text-tagline-3 text-secondary/60 mt-0.5">Registrations Open · Closing Nov 28</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ── 3. 4 Metric Stat Cards (Faithful to Image Reference) ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: Briefcase, val: '1,200+', label: 'Active Internships', trend: '+14% this week', tone: 'bg-primary-50 text-primary-600 border-primary-100' },
          { icon: Building2, val: '350+', label: 'Hiring Companies', trend: 'Fortune 500 & Startups', tone: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
          { icon: Users, val: '50,000+', label: 'Students Registered', trend: 'Pan-India Reach', tone: 'bg-blue-50 text-blue-600 border-blue-100' },
          { icon: Star, val: '4.8/5', label: 'Student Satisfaction', trend: 'Verified Reviews', tone: 'bg-blue-50 text-blue-600 border-blue-100' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="flex items-center gap-4 p-5 hover:border-primary-300 hover:shadow-md transition-all group">
              <span className={cx('flex size-13 shrink-0 items-center justify-center rounded-2xl border shadow-xs group-hover:scale-110 transition-transform', s.tone)}>
                <Icon className="size-6.5" />
              </span>
              <div>
                <p className="text-heading-5 sm:text-heading-4 font-extrabold text-secondary tracking-tight leading-tight">{s.val}</p>
                <p className="text-tagline-3 text-secondary/70 font-semibold mt-0.5">{s.label}</p>
                <p className="text-[10px] text-secondary/50 font-medium mt-0.5">{s.trend}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* ── 4. Browse by Domain with Carousel Controls (Image Reference) ── */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-heading-6 font-extrabold text-secondary tracking-tight">Browse by Domain</h3>
            <p className="text-tagline-3 text-secondary/60">Filter verified internships by your target specialization</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDomain('all')}
              className="text-xs font-bold text-primary-600 hover:text-primary-700 hover:underline mr-1 cursor-pointer"
            >
              View All Domains →
            </button>
            <button
              onClick={() => scrollLeft(domainScrollRef)}
              className="flex size-9 items-center justify-center rounded-full border border-stroke-3 bg-white text-secondary/70 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-300 shadow-xs cursor-pointer active:scale-95 transition-all"
              aria-label="Previous Domains"
            >
              <ChevronLeft className="size-4.5" />
            </button>
            <button
              onClick={() => scrollRight(domainScrollRef)}
              className="flex size-9 items-center justify-center rounded-full border border-stroke-3 bg-white text-secondary/70 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-300 shadow-xs cursor-pointer active:scale-95 transition-all"
              aria-label="Next Domains"
            >
              <ChevronRight className="size-4.5" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel */}
        <div
          ref={domainScrollRef}
          className="flex gap-3.5 overflow-x-auto pb-3 pt-1 scroll-smooth scrollbar-none"
        >
          {DOMAINS.map(d => {
            const Icon = d.icon;
            const isSel = selectedDomain === d.label;
            return (
              <button
                key={d.id}
                onClick={() => setSelectedDomain(isSel ? 'all' : d.label)}
                className={cx(
                  'flex min-w-[180px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-3xl border p-4.5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-md',
                  isSel
                    ? 'border-primary-500 bg-gradient-to-b from-primary-50 to-primary-100/60 shadow-md ring-2 ring-primary-500/20'
                    : d.color
                )}
              >
                <span className={cx('flex size-11 items-center justify-center rounded-2xl shadow-xs mb-2.5 transition-transform group-hover:scale-110', isSel ? 'bg-primary-600 text-white' : d.iconBg)}>
                  <Icon className="size-5.5" />
                </span>
                <p className="font-bold text-xs text-secondary leading-snug">{d.label}</p>
                <p className="text-[10px] text-secondary/60 font-semibold mt-0.5">{d.count}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 5. Search & Filter Control Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-stroke-4 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-secondary/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by role, company, or skills (e.g. AI, Google, Python, Figma)..."
              className="w-full rounded-full border border-stroke-4 bg-slate-50/70 pl-10 pr-4 py-2 text-xs font-medium text-secondary placeholder:text-secondary/40 focus:border-primary-500 focus:bg-white focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary/40 hover:text-secondary"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Stipend Range Filter */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-secondary/70 flex items-center gap-1">
            <SlidersHorizontal className="size-3.5 text-primary-600" /> Min Stipend:
          </span>
          <div className="flex gap-1">
            {[
              { val: 0, label: 'All' },
              { val: 40000, label: '₹40k+' },
              { val: 60000, label: '₹60k+' },
              { val: 100000, label: '₹1L+' },
            ].map(tier => (
              <button
                key={tier.val}
                onClick={() => setStipendFilter(tier.val)}
                className={cx(
                  'rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer',
                  stipendFilter === tier.val
                    ? 'bg-primary-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-secondary/70 hover:bg-slate-200'
                )}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── 6. Latest Internships with Work Mode Tabs & Cards (Faithful to Image) ── */}
      <div className="space-y-4 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-heading-6 font-extrabold text-secondary tracking-tight">Latest Internships</h3>
              <span className="rounded-full bg-primary-100 text-primary-800 text-[11px] font-bold px-2.5 py-0.5">
                {filteredList.length} Open
              </span>
            </div>
            <p className="text-tagline-3 text-secondary/60">Verified stipends, mentorship tracks, and direct PPO conversion</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Work Mode Filter Tabs (Exact Match to Image Reference) */}
            <div className="flex rounded-full border border-stroke-3 bg-white p-1 shadow-xs">
              {(['All', 'Remote', 'On-site', 'Hybrid'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilterMode(tab)}
                  className={cx(
                    'cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition-all',
                    filterMode === tab
                      ? 'bg-primary-600 text-white shadow-xs'
                      : 'text-secondary/70 hover:text-secondary hover:bg-slate-50'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                setFilterMode('All');
                setSelectedDomain('all');
                setStipendFilter(0);
                setSearchQuery('');
              }}
              className="text-xs font-bold text-primary-600 hover:underline hidden sm:inline-block cursor-pointer"
            >
              View All →
            </button>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scrollLeft(internshipScrollRef)}
                className="flex size-9 items-center justify-center rounded-full border border-stroke-3 bg-white text-secondary/70 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-300 shadow-xs cursor-pointer active:scale-95 transition-all"
                aria-label="Previous Internships"
              >
                <ChevronLeft className="size-4.5" />
              </button>
              <button
                onClick={() => scrollRight(internshipScrollRef)}
                className="flex size-9 items-center justify-center rounded-full border border-stroke-3 bg-white text-secondary/70 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-300 shadow-xs cursor-pointer active:scale-95 transition-all"
                aria-label="Next Internships"
              >
                <ChevronRight className="size-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Internship Cards Grid (Exact matching layout of Image: Logo, Title, Pills, Apply Now →) */}
        {filteredList.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stroke-3 bg-white p-12 text-center space-y-3">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-600 mx-auto">
              <Search className="size-7" />
            </span>
            <h4 className="font-bold text-secondary text-base">No matching internships found</h4>
            <p className="text-tagline-2 text-secondary/60 max-w-sm mx-auto">
              Try adjusting your search keywords, work mode, or minimum stipend filters.
            </p>
            <button
              onClick={() => {
                setFilterMode('All');
                setSelectedDomain('all');
                setStipendFilter(0);
                setSearchQuery('');
              }}
              className="rounded-full bg-primary-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-primary-700 cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div
            ref={internshipScrollRef}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredList.map(item => {
              const isSaved = savedIds.includes(item.id);
              const isApplied = appliedIds.includes(item.id);

              return (
                <Card
                  key={item.id}
                  className="flex flex-col justify-between hover:border-primary-400 hover:shadow-xl transition-all duration-300 group relative overflow-hidden bg-white"
                >
                  {/* Featured Ribbon */}
                  {item.featured && (
                    <div className="absolute -top-6 -right-6 size-14 bg-gradient-to-bl from-blue-400 to-blue-500 rotate-45 flex items-end justify-center pb-0.5 shadow-xs">
                      <Star className="size-3 text-white fill-white" />
                    </div>
                  )}

                  <div>
                    {/* Header Row: Company Logo + Name + Bookmark */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CompanyLogo type={item.companyLogoType} size="md" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-extrabold text-secondary text-sm leading-tight">{item.company}</h4>
                            <CheckCircle2 className="size-3 text-emerald-600 fill-emerald-100" />
                          </div>
                          <p className="text-[11px] text-secondary/60 font-medium mt-0.5">{item.domain}</p>
                        </div>
                      </div>

                      <button
                        onClick={e => toggleSave(item.id, e)}
                        className="rounded-xl p-2 text-secondary/40 hover:text-primary-600 hover:bg-primary-50 transition-colors cursor-pointer"
                        title={isSaved ? 'Unsave' : 'Save Internship'}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="size-4.5 text-primary-600 fill-primary-100" />
                        ) : (
                          <Bookmark className="size-4.5" />
                        )}
                      </button>
                    </div>

                    {/* Role Title */}
                    <h5 className="mt-3.5 font-bold text-secondary text-base group-hover:text-primary-600 transition-colors">
                      {item.title}
                    </h5>

                    {/* Badges Bar (Matches Image: Mode, Duration, Stipend) */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className={cx(
                        'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold text-[11px]',
                        item.workMode === 'Remote' ? 'bg-primary-50 text-primary-700 border border-primary-200/60' :
                        item.workMode === 'Hybrid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60' :
                        'bg-slate-100 text-secondary/80 border border-slate-200/60'
                      )}>
                        {item.workMode === 'Remote' ? <Globe className="size-3" /> : item.workMode === 'Hybrid' ? <Building2 className="size-3" /> : <MapPin className="size-3" />}
                        {item.workMode}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-[11px] text-secondary/70">
                        <Calendar className="size-3" /> {item.duration}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-extrabold text-[11px] text-emerald-700">
                        {item.stipend}
                      </span>
                    </div>

                    {/* Skills pills */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.skills.slice(0, 3).map(sk => (
                        <span key={sk} className="rounded-md bg-slate-50 border border-stroke-4 px-2 py-0.5 text-[10px] font-medium text-secondary/70">
                          {sk}
                        </span>
                      ))}
                      {item.skills.length > 3 && (
                        <span className="rounded-md bg-slate-50 border border-stroke-4 px-1.5 py-0.5 text-[10px] font-medium text-secondary/50">
                          +{item.skills.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Deadline + Apply Now (Exact format as reference image) */}
                  <div className="mt-4.5 flex items-center justify-between border-t border-stroke-4 pt-3 text-xs">
                    <span className="text-[11px] font-semibold text-blue-800 bg-blue-50 rounded-full px-2.5 py-0.5 border border-blue-200/60 flex items-center gap-1">
                      <Clock className="size-3 text-blue-600" /> {item.deadline}
                    </span>

                    <button
                      onClick={() => handleOpenApply(item)}
                      className={cx(
                        'inline-flex items-center gap-1.5 font-extrabold text-xs transition-all cursor-pointer group-hover:translate-x-0.5',
                        isApplied ? 'text-emerald-700 hover:text-emerald-800' : 'text-primary-600 hover:text-primary-700'
                      )}
                    >
                      {isApplied ? (
                        <>
                          <Check className="size-3.5 text-emerald-600" />
                          <span>Applied</span>
                        </>
                      ) : (
                        <>
                          <span>Apply Now</span>
                          <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ── 7. Why Apply via Syllabus India? (Student Value Strip) ── */}
      <div className="rounded-4xl border border-primary-200/70 bg-gradient-to-r from-primary-50/50 via-white to-violet-50/40 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-stroke-4 pb-5 mb-5">
          <div>
            <span className="badge badge-yellow-v2 mb-1.5">Student Guarantee</span>
            <h4 className="text-heading-6 font-extrabold text-secondary">Why Apply Through Syllabus India?</h4>
            <p className="text-tagline-3 text-secondary/60">Every internship is institution-verified with guaranteed stipends & legal contracts</p>
          </div>
          <Link
            href="/dashboard/student/profile"
            className="inline-flex items-center gap-2 rounded-full bg-white border border-primary-300 px-5 py-2.5 text-xs font-bold text-primary-700 shadow-2xs hover:bg-primary-50 transition-colors"
          >
            <ShieldCheck className="size-4 text-primary-600" />
            <span>Verify Student Profile</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, title: '100% Verified Stipends', desc: 'Direct corporate escrow deposit. No unpaid or fake internship listings.' },
            { icon: Target, title: 'High PPO Conversion', desc: '78% of Syllabus interns receive Pre-Placement full-time employment offers.' },
            { icon: User, title: '1:1 Industry Mentors', desc: 'Paired with Senior Engineers from Google, Swiggy, and Razorpay for weekly check-ins.' },
            { icon: Award, title: 'University Credit', desc: 'Automated attendance, evaluation rubric, and AICTE credit approval dossier.' },
          ].map(feature => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="rounded-2xl border border-white bg-white/80 p-4 shadow-2xs space-y-2">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <Icon className="size-4.5" />
                </span>
                <p className="font-bold text-xs text-secondary">{feature.title}</p>
                <p className="text-[11px] text-secondary/65 leading-relaxed">{feature.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 8. Notification Alert Modal (Faithful to Image Set Alerts) ── */}
      {alertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-4xl bg-white p-7 shadow-2xl space-y-4 border border-stroke-3">
            <div className="flex items-center justify-between border-b border-stroke-4 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                  <Bell className="size-5" />
                </span>
                <div>
                  <h4 className="font-extrabold text-secondary text-base leading-tight">Internship Alerts</h4>
                  <p className="text-[11px] text-secondary/50">Personalized daily & instant opportunity drops</p>
                </div>
              </div>
              <button
                onClick={() => { setAlertModal(false); setAlertSuccess(false); }}
                className="rounded-full p-1.5 text-secondary/40 hover:text-secondary hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {alertSuccess ? (
              <div className="py-6 text-center space-y-3">
                <span className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mx-auto">
                  <Check className="size-7" />
                </span>
                <h5 className="font-extrabold text-secondary text-base">Alerts Activated!</h5>
                <p className="text-tagline-2 text-secondary/70">
                  You will receive instant alerts for <strong>{alertFormDomain}</strong> roles offering ₹35,000+ monthly stipend.
                </p>
                <button
                  onClick={() => { setAlertModal(false); setAlertSuccess(false); }}
                  className="rounded-full bg-primary-600 px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-primary-700 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="text-tagline-2 text-secondary/75 leading-relaxed">
                  Never miss out! Get priority notification via Email & WhatsApp when new verified openings drop.
                </p>

                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-xs font-bold text-secondary block mb-1">Target Specialization</label>
                    <select
                      value={alertFormDomain}
                      onChange={e => setAlertFormDomain(e.target.value)}
                      className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                    >
                      <option>All Technical Domains</option>
                      <option>AI & Machine Learning</option>
                      <option>Software Development</option>
                      <option>Data Science & Analytics</option>
                      <option>Design & UI/UX</option>
                      <option>Cloud & DevOps</option>
                      <option>Marketing & Growth</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-secondary block mb-1">Notification Frequency</label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button type="button" className="rounded-xl border border-primary-500 bg-primary-50 p-2.5 font-bold text-primary-700 text-center">
                        ⚡ Instant Notification
                      </button>
                      <button type="button" className="rounded-xl border border-stroke-4 bg-slate-50 p-2.5 font-medium text-secondary/70 text-center">
                        📅 Daily Digest (8 PM)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-secondary block mb-1">Email / WhatsApp</label>
                    <input
                      type="text"
                      defaultValue="arjun.mehta@campus.edu"
                      className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2.5 pt-3">
                  <Btn variant="outline" className="flex-1" onClick={() => setAlertModal(false)}>
                    Cancel
                  </Btn>
                  <Btn variant="primary" className="flex-1" onClick={() => setAlertSuccess(true)}>
                    <Bell className="size-4 mr-1.5" /> Save Alerts
                  </Btn>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── 9. Saved Internships Drawer ── */}
      {savedDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md h-full bg-white p-6 shadow-2xl flex flex-col justify-between border-l border-stroke-3">
            <div>
              <div className="flex items-center justify-between border-b border-stroke-4 pb-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Bookmark className="size-5" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-secondary text-base">Saved Internships</h4>
                    <p className="text-[11px] text-secondary/60">{savedIds.length} bookmarks saved</p>
                  </div>
                </div>
                <button
                  onClick={() => setSavedDrawerOpen(false)}
                  className="rounded-full p-1.5 text-secondary/40 hover:text-secondary hover:bg-slate-100 cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 overflow-y-auto max-h-[70vh] pr-1">
                {savedIds.length === 0 ? (
                  <div className="py-12 text-center text-xs text-secondary/50">
                    No internships bookmarked yet. Click the bookmark icon on any card to save.
                  </div>
                ) : (
                  allInternships.filter(i => savedIds.includes(i.id)).map(item => (
                    <div key={item.id} className="rounded-2xl border border-stroke-4 p-3.5 hover:border-primary-300 transition-colors bg-slate-50/60 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogo type={item.companyLogoType} size="sm" />
                          <div>
                            <p className="font-bold text-xs text-secondary">{item.title}</p>
                            <p className="text-[10px] text-secondary/60">{item.company} • {item.workMode}</p>
                          </div>
                        </div>
                        <button onClick={() => toggleSave(item.id)} className="text-secondary/40 hover:text-rose-600">
                          <X className="size-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-xs">
                        <span className="font-bold text-emerald-700 text-[11px]">{item.stipend}</span>
                        <button
                          onClick={() => { setSavedDrawerOpen(false); handleOpenApply(item); }}
                          className="text-[11px] font-bold text-primary-600 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          Apply Now <ArrowRight className="size-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-stroke-4 pt-4">
              <button
                onClick={() => setSavedDrawerOpen(false)}
                className="w-full rounded-full bg-slate-100 py-2.5 text-xs font-bold text-secondary hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 10. Interactive Application Drawer / Modal ── */}
      {activeInternship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-xl rounded-4xl bg-white p-6 sm:p-7 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto border border-stroke-3">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-stroke-4 pb-4">
              <div className="flex items-center gap-3.5">
                <CompanyLogo type={activeInternship.companyLogoType} size="lg" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-secondary text-lg leading-tight">{activeInternship.title}</h4>
                    <CheckCircle2 className="size-4 text-emerald-600 fill-emerald-100" />
                  </div>
                  <p className="text-xs text-primary-700 font-bold mt-0.5">
                    {activeInternship.company} • {activeInternship.location}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setActiveInternship(null); setApplicationSubmitted(false); }}
                className="rounded-full p-1.5 text-secondary/40 hover:text-secondary hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {applicationSubmitted ? (
              <div className="py-8 text-center space-y-3.5">
                <span className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mx-auto animate-bounce">
                  <Check className="size-8" />
                </span>
                <h5 className="font-extrabold text-secondary text-xl">Application Submitted!</h5>
                <p className="text-tagline-2 text-secondary/75 max-w-md mx-auto">
                  Your verified profile and resume have been dispatched directly to the recruiting team at{' '}
                  <strong>{activeInternship.company}</strong>.
                </p>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 inline-block text-left space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" /> Application ID: #SYL-{Math.floor(100000 + Math.random() * 900000)}
                  </p>
                  <p className="text-emerald-800 text-[11px]">Expected decision feedback turnaround: 3-5 business days.</p>
                </div>

                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => { setActiveInternship(null); setApplicationSubmitted(false); }}
                    className="rounded-full bg-primary-600 px-7 py-3 text-xs font-bold text-white shadow-xs hover:bg-primary-700 cursor-pointer"
                  >
                    View More Internships
                  </button>
                  <Link
                    href="/dashboard/student/applications"
                    className="rounded-full border border-stroke-3 px-5 py-3 text-xs font-bold text-secondary hover:bg-slate-100 transition-colors"
                  >
                    Track in My Applications →
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {/* Highlights Pills */}
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-3 py-1 font-bold text-primary-700">
                    <Globe className="size-3.5" /> {activeInternship.workMode}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1 font-extrabold text-emerald-700">
                    💰 {activeInternship.stipend}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1 font-bold text-indigo-700">
                    ⏱️ {activeInternship.duration}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1 font-bold text-blue-800">
                    🎯 {activeInternship.ppoRate} PPO Rate
                  </span>
                </div>

                {/* ATS Match Gauge */}
                <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 to-teal-50/50 p-4 text-xs text-emerald-900 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white font-black text-sm">
                      94%
                    </span>
                    <div>
                      <p className="font-bold text-emerald-950">High Profile & Resume Match</p>
                      <p className="text-[11px] text-emerald-800">Your profile meets 5 out of 5 required skills for this role.</p>
                    </div>
                  </div>
                  <Sparkles className="size-5 text-emerald-600 shrink-0" />
                </div>

                {/* Overview */}
                <div className="space-y-1.5">
                  <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60">Overview</h5>
                  <p className="text-tagline-2 text-secondary/80 leading-relaxed bg-slate-50/70 p-3.5 rounded-2xl border border-stroke-4">
                    {activeInternship.description}
                  </p>
                </div>

                {/* Key Responsibilities */}
                <div className="space-y-1.5">
                  <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60">Key Responsibilities</h5>
                  <ul className="space-y-1.5 text-xs text-secondary/80">
                    {activeInternship.responsibilities.map((res, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="size-3.5 text-primary-600 shrink-0 mt-0.5" />
                        <span>{res}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Competencies */}
                <div className="space-y-1.5">
                  <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60">Required Competencies</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {activeInternship.skills.map(s => (
                      <span key={s} className="rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-800 border border-primary-200/50">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Perks & Benefits */}
                <div className="space-y-1.5">
                  <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60">Perks & Compensation</h5>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {activeInternship.perks.map(p => (
                      <span key={p} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-secondary/80">
                        🎁 {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Submission CTA */}
                <div className="border-t border-stroke-4 pt-3 flex flex-wrap gap-2.5">
                  <Btn variant="outline" onClick={() => setActiveInternship(null)}>
                    Cancel
                  </Btn>
                  <Btn
                    variant="ghost"
                    onClick={() => {
                      setAtsTarget({
                        role: activeInternship.title,
                        jd: `${activeInternship.title} at ${activeInternship.company}\nSkills: ${activeInternship.skills.join(', ')}\n${activeInternship.description}`,
                      });
                      setActiveInternship(null);
                      router.push('/dashboard/student/resume-builder?tab=ai');
                    }}
                  >
                    <Sparkles className="mr-1.5 size-4 text-blue-600" /> Tailor Resume
                  </Btn>
                  <Btn variant="primary" className="flex-1" onClick={handleConfirmSubmit}>
                    <Send className="mr-1.5 size-4" /> Submit 1-Click Application
                  </Btn>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── 11. Post Internship Modal (Recruiter / Placement Officer / HR / Admin) ── */}
      {postModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <form onSubmit={submitPostInternship} className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4 border border-stroke-3">
            <div className="flex items-center justify-between border-b border-stroke-4 pb-3">
              <div>
                <h4 className="font-extrabold text-secondary text-base">Post Live Internship</h4>
                <p className="text-xs text-secondary/60">Publishes directly to the shared Internship Engine across all portals.</p>
              </div>
              <button type="button" onClick={() => setPostModal(false)} className="rounded-full p-1.5 text-secondary/50 hover:bg-slate-100"><X className="size-5" /></button>
            </div>
            {postMsg && <p role="alert" className="rounded-xl bg-[#ffe4dc] px-3 py-2 text-xs text-[#b3361a]">{postMsg}</p>}
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <input required placeholder="Internship Title (e.g. Frontend Intern)" value={postForm.title} onChange={(e) => setPostForm((f) => ({ ...f, title: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
              <input required placeholder="Company Name" value={postForm.company} onChange={(e) => setPostForm((f) => ({ ...f, company: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
              <input placeholder="Location (e.g. Bengaluru / Remote)" value={postForm.location} onChange={(e) => setPostForm((f) => ({ ...f, location: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
              <select value={postForm.workMode} onChange={(e) => setPostForm((f) => ({ ...f, workMode: e.target.value as 'Remote' | 'On-site' | 'Hybrid' }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500">
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
              <input placeholder="Duration (e.g. 3 Months)" value={postForm.duration} onChange={(e) => setPostForm((f) => ({ ...f, duration: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
              <input placeholder="Stipend (e.g. ₹30,000 / mo)" value={postForm.stipend} onChange={(e) => setPostForm((f) => ({ ...f, stipend: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
              <select value={postForm.domain} onChange={(e) => setPostForm((f) => ({ ...f, domain: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500">
                <option value="Software Development">Software Development</option>
                <option value="AI & ML">AI &amp; ML</option>
                <option value="Data Science">Data Science</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Product & Growth">Product &amp; Growth</option>
              </select>
              <input placeholder="Skills (comma separated)" value={postForm.skills} onChange={(e) => setPostForm((f) => ({ ...f, skills: e.target.value }))} className="rounded-xl border border-stroke-3 px-3 py-2 outline-none focus:border-blue-500" />
            </div>
            <textarea rows={3} placeholder="Role description and key responsibilities..." value={postForm.description} onChange={(e) => setPostForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-xl border border-stroke-3 px-3 py-2 text-xs outline-none focus:border-blue-500" />
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="outline" onClick={() => setPostModal(false)}>Cancel</Btn>
              <Btn type="submit" disabled={posting}>{posting ? 'Publishing...' : 'Publish Internship'}</Btn>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
