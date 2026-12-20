'use client';
import { ArrowRight, Bot, BriefcaseBusiness, CalendarClock, Check, Clock, Code2, Coins, Flame, GraduationCap, ClipboardCheck, MapPin, Medal, Mic, Rocket, Send, Sparkles, Target, Trophy, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { GithubCalendar } from '@/components/ui/github-calendar';
import { makeActivity } from './activityData';
import { HBars, Ring } from './charts';
import { Avatar, Btn, Card, CardHeader, IconChip, Pill, Progress, StatCard, Tabs } from './ui';

type Tab = 'jobs' | 'internships' | 'competitions' | 'drives';

const OPPORTUNITIES: Record<Tab, { org: string; title: string; meta: string; tag: string; tone: 'violet' | 'green' | 'cyan' | 'yellow'; match: number; deadline: string }[]> = {
  jobs: [
    { org: 'Google India', title: 'Associate Software Engineer', meta: 'Bengaluru · 34 LPA', tag: 'On-campus', tone: 'violet', match: 94, deadline: '2 days left' },
    { org: 'Atlassian', title: 'Frontend Engineer 1', meta: 'Remote · 28 LPA', tag: 'Off-campus', tone: 'cyan', match: 91, deadline: '5 days left' },
    { org: 'Microsoft', title: 'Cloud Solution Engineer', meta: 'Hyderabad · 26 LPA', tag: 'On-campus', tone: 'violet', match: 89, deadline: '1 week left' },
  ],
  internships: [
    { org: 'Razorpay', title: 'Backend Intern (6 months)', meta: 'Bengaluru · 60K / month', tag: 'PPO', tone: 'green', match: 87, deadline: '3 days left' },
    { org: 'Zomato', title: 'Data Analyst Intern', meta: 'Gurugram · 45K / month', tag: 'Hybrid', tone: 'cyan', match: 82, deadline: '6 days left' },
    { org: 'Nvidia', title: 'AI Research Intern', meta: 'Pune · 80K / month', tag: 'PPO', tone: 'green', match: 78, deadline: '9 days left' },
  ],
  competitions: [
    { org: 'Syllabus x TCS', title: 'National Coding Qualifier', meta: 'Online · 10,000+ teams', tag: 'Rated', tone: 'yellow', match: 92, deadline: 'Starts Sat' },
    { org: 'Google', title: 'Solution Challenge 2026', meta: 'Team of 4 · Prizes 10L', tag: 'Hackathon', tone: 'yellow', match: 85, deadline: '2 weeks left' },
    { org: 'Syllabus', title: 'Placement Duel: SDE-1 Sprint', meta: '1v1 · 45 mins', tag: 'Live', tone: 'violet', match: 90, deadline: 'Always on' },
  ],
  drives: [
    { org: 'Amazon', title: 'Campus Drive: SDE-1', meta: 'Your college · Auditorium', tag: 'Tomorrow', tone: 'violet', match: 90, deadline: '10:00 AM' },
    { org: 'Deloitte', title: 'Technology Analyst', meta: 'Your college · Lab 3', tag: 'Next week', tone: 'cyan', match: 84, deadline: 'Nov 18' },
    { org: 'Infosys', title: 'Systems Engineer', meta: 'Online assessment', tag: 'Open', tone: 'green', match: 80, deadline: 'Nov 22' },
  ],
};

const TILES = [
  { label: 'Internships', href: '/dashboard/student/jobs', icon: GraduationCap, bg: 'bg-primary-100 text-primary-700' },
  { label: 'Jobs', href: '/dashboard/student/jobs', icon: BriefcaseBusiness, bg: 'bg-ns-cyan-light text-[#0b6a72]' },
  { label: 'Competitions', href: '/dashboard/student/practice', icon: Trophy, bg: 'bg-ns-yellow-light text-[#a18c00]' },
  { label: 'Mock tests', href: '/dashboard/student/practice', icon: ClipboardCheck, bg: 'bg-ns-green-light text-[#3f6b00]' },
  { label: 'Mock interviews', href: '/dashboard/student/mock-interview', icon: Mic, bg: 'bg-[#ffe4dc] text-[#b3361a]' },
  { label: 'Hackathons', href: '/dashboard/student/practice', icon: Code2, bg: 'bg-primary-100 text-primary-700' },
  { label: 'Mentorships', href: '/dashboard/student/career-hub', icon: Users, bg: 'bg-ns-cyan-light text-[#0b6a72]' },
];

const STAGES = ['Applied', 'ATS screened', 'Tech round', 'Partner round', 'Offer'];
const APPS = [
  { company: 'Google India', role: 'Associate Software Engineer', stage: 3, ats: 94, next: 'Technical interview, tomorrow 10:00 AM' },
  { company: 'Atlassian', role: 'Frontend Engineer 1', stage: 2, ats: 91, next: 'Coding assessment under review' },
  { company: 'Microsoft', role: 'Cloud Solution Engineer', stage: 4, ats: 89, next: 'Final partner interview on Friday' },
];

const PLAN = ['Solve 2 graph problems', 'Mock interview: system design', 'Fix 3 resume bullets', 'Read: Docker networking cheat sheet'];
const LEADERS = [
  { name: 'Priya Sharma', pts: 4820, college: 'IIT Bombay' },
  { name: 'Rohan Verma', pts: 4610, college: 'NIT Trichy' },
  { name: 'Arjun Mehta', pts: 4480, college: 'You', me: true },
  { name: 'Meera Nair', pts: 4310, college: 'BITS Pilani' },
];

export default function StudentDashboard() {
  const [tab, setTab] = useState<Tab>('jobs');
  const [activity] = useState(makeActivity);
  const [sel, setSel] = useState(0);
  const [done, setDone] = useState<number[]>([0]);
  const [left, setLeft] = useState(4 * 3600 + 18 * 60 + 45);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const hh = String(Math.floor(left / 3600)).padStart(2, '0');
  const mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const app = APPS[sel];
  const progress = Math.round((done.length / PLAN.length) * 100);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="from-primary-500 via-primary-600 to-primary-800 relative overflow-hidden rounded-[28px] bg-gradient-to-br p-6 text-white md:p-8">
        <div className="bg-ns-cyan/30 absolute -top-24 -right-16 size-72 rounded-full blur-3xl" />
        <div className="bg-ns-green/20 absolute -bottom-28 left-1/3 size-72 rounded-full blur-3xl" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_auto]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-tagline-3 backdrop-blur"><Flame className="size-3.5 text-ns-yellow" /> 12-day streak</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-tagline-3 backdrop-blur"><Clock className="size-3.5" /> Amazon drive in {hh}:{mm}:{ss}</span>
            </div>
            <h1 className="!text-heading-5 md:!text-heading-3 !font-medium !text-white">Good morning, Arjun. You are 94% matched for Google SWE.</h1>
            <p className="!text-white/75 max-w-[560px]">Finish today&apos;s plan, take a 10-minute system design mock and you will unlock the fast-track slot before tomorrow&apos;s technical round.</p>
            <div className="flex flex-wrap gap-2.5">
              <Btn variant="dark" className="!bg-white !text-secondary hover:!bg-ns-green" href="/dashboard/student/mock-interview">Start 10-min prep lab <ArrowRight className="size-4" /></Btn>
              <Btn variant="ghost" className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20" href="/dashboard/student/ats-score">View ATS report</Btn>
            </div>
          </div>
          <div className="mx-auto flex items-center gap-5 rounded-3xl bg-white/12 p-5 backdrop-blur">
            <Ring value={89} size={112} stroke={11} color="#c6f56f" label="89" sub="ATS /100" />
            <div className="space-y-2 text-tagline-3">
              <p className="flex items-center gap-2"><Check className="size-4 text-ns-green" /> 24 keywords matched</p>
              <p className="flex items-center gap-2"><Target className="size-4 text-ns-yellow" /> 3 gaps to close</p>
              <p className="flex items-center gap-2"><Medal className="size-4 text-ns-cyan" /> Top 8% in your branch</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Applications" value="12" delta="+3 this week" icon={Send} tone="violet" spark={[3, 4, 4, 6, 7, 9, 12]} />
        <StatCard label="Shortlisted" value="5" delta="42% rate" icon={GraduationCap} tone="green" color="#7bc31a" spark={[1, 1, 2, 3, 3, 4, 5]} />
        <StatCard label="Interviews" value="3" delta="1 tomorrow" icon={CalendarClock} tone="cyan" color="#2cc4d0" spark={[0, 1, 1, 2, 2, 3, 3]} />
        <StatCard label="Profile strength" value="86%" delta="+6%" icon={Rocket} tone="yellow" color="#d4b700" spark={[60, 66, 70, 74, 78, 82, 86]} />
      </div>

      {/* Explore tiles (Unstop-style) */}
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {TILES.map((t) => (
          <Link key={t.label} href={t.href} className="group flex flex-col items-center gap-2.5 rounded-3xl border border-white bg-gradient-to-b from-white to-primary-50 p-4 text-center shadow-1 transition-all hover:-translate-y-1 hover:shadow-2">
            <span className={`flex size-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${t.bg}`}><t.icon className="size-6" /></span>
            <span className="text-tagline-3 text-secondary font-medium">{t.label}</span>
          </Link>
        ))}
      </div>

      {/* Daily challenge, prep progress and gamification (Techsnap-style) */}
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="from-secondary to-primary-800 relative isolate overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white">
          <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-40" style={{ backgroundImage: "url(/images/syllabus-gradient-grain.jpg)" }} />
          <div className="bg-primary-400/40 absolute -right-10 -bottom-10 size-48 rounded-full blur-3xl" />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-tagline-3"><Zap className="size-3.5 text-ns-yellow" /> Daily challenge</span>
          <h3 className="!text-heading-5 mt-4 !font-medium !text-white">Solve today&apos;s problem and win ₹100</h3>
          <p className="mt-2 !text-white/70">Longest common subsequence. 2,184 students have already submitted.</p>
          <Btn variant="dark" className="relative mt-5 !bg-ns-green !text-secondary hover:!bg-white">Join challenge <ArrowRight className="size-4" /></Btn>
        </section>

        <Card>
          <CardHeader title="Interview prep progress" sub="Questions solved across all topics" />
          <div className="from-primary-50 to-ns-cyan-light rounded-2xl bg-gradient-to-br p-4">
            <p className="text-tagline-3">Ready when you are</p>
            <p className="text-secondary mt-1"><span className="text-heading-4 font-medium">86</span><span className="text-tagline-2"> / 1472 questions solved</span></p>
            <div className="mt-3"><Progress value={6} /></div>
          </div>
          <div className="mt-4 grid grid-cols-3 divide-x divide-stroke-4 text-center">
            {[['86', 'Attempted'], ['9/72', 'Tests'], ['78%', 'Accuracy']].map(([v, l]) => (
              <div key={l}><p className="text-tagline-1 text-secondary font-medium">{v}</p><p className="text-[11px]">{l}</p></div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="grid grid-cols-3 gap-3">
            {[{ icon: Flame, v: '12', l: 'Streak', bg: 'bg-[#ffe4dc] text-[#e8590c]' }, { icon: Coins, v: '480', l: 'Coins', bg: 'bg-ns-yellow-light text-[#a18c00]' }, { icon: Zap, v: '4,480', l: 'XP', bg: 'bg-primary-100 text-primary-600' }].map((s) => (
              <div key={s.l} className={`rounded-2xl p-3 text-center ${s.bg}`}>
                <s.icon className="mx-auto size-6" />
                <p className="text-heading-6 text-secondary mt-1 font-medium">{s.v}</p>
                <p className="text-[11px]">{s.l}</p>
              </div>
            ))}
          </div>
          <p className="text-tagline-3 mt-5 mb-2.5 flex items-center gap-1.5"><Flame className="size-4 text-[#e8590c]" /> Weekly streak</p>
          <div className="flex justify-between">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
              <div key={d} className="flex flex-col items-center gap-1.5">
                <span className={`flex size-8 items-center justify-center rounded-full border-2 ${i < 5 ? 'border-primary-500 bg-primary-500 text-white' : 'border-stroke-3 text-secondary/30'}`}>{i < 5 && <Check className="size-4" />}</span>
                <span className="text-[10px]">{d}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Practice activity (calendar) */}
      <Card>
        <CardHeader title="Practice activity" sub="Problems solved, lessons passed and mock interviews over the last year" />
        <div className="overflow-x-auto pb-2">
          <GithubCalendar data={activity} title="Your practice" unit="activities" colorSchema="purple" shape="rounded" showTotal />
        </div>
      </Card>

      {/* Opportunities */}
      <Card>
        <CardHeader title="Opportunities picked for you" sub="Ranked by your ATS match and skills" action={
          <Tabs<Tab> value={tab} onChange={setTab} tabs={[{ id: 'jobs', label: 'Jobs' }, { id: 'internships', label: 'Internships' }, { id: 'competitions', label: 'Competitions' }, { id: 'drives', label: 'Campus drives' }]} />
        } />
        <div className="grid gap-4 md:grid-cols-3">
          {OPPORTUNITIES[tab].map((o) => {
            const key = o.org + o.title;
            const isSaved = saved.includes(key);
            return (
              <div key={key} className="group bg-background-2 hover:border-primary-300 flex flex-col rounded-2xl border border-transparent p-4 transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-2">
                <div className="flex items-start justify-between">
                  <Avatar name={o.org} />
                  <Pill tone={o.tone}>{o.tag}</Pill>
                </div>
                <h4 className="!text-tagline-1 !font-medium mt-3">{o.title}</h4>
                <p className="text-tagline-3 mt-0.5 flex items-center gap-1"><MapPin className="size-3" /> {o.org} · {o.meta}</p>
                <div className="mt-4 flex items-center gap-2"><Progress value={o.match} tone="violet" /><span className="text-tagline-3 text-secondary w-20 text-right font-medium">{o.match}% match</span></div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-tagline-3 text-[#b3361a]">{o.deadline}</span>
                  <div className="flex gap-2">
                    <Btn variant="ghost" onClick={() => setSaved((s) => (isSaved ? s.filter((x) => x !== key) : [...s, key]))}>{isSaved ? 'Saved' : 'Save'}</Btn>
                    <Btn>Apply</Btn>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Application journey */}
        <Card className="xl:col-span-2">
          <CardHeader title="Application journey" sub="Click an application to see where you stand" />
          <div className="mb-5 flex flex-wrap gap-2">
            {APPS.map((a, i) => (
              <button key={a.company} onClick={() => setSel(i)} className={`text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium transition-colors ${i === sel ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 text-secondary/70 hover:border-primary-400'}`}>{a.company}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <IconChip icon={BriefcaseBusiness} />
            <div className="flex-1"><p className="text-tagline-1 text-secondary font-medium">{app.role}</p><p className="text-tagline-3">{app.company}</p></div>
            <Pill tone="violet">ATS {app.ats}</Pill>
          </div>
          <ol className="mt-6 grid grid-cols-5 gap-2">
            {STAGES.map((s, i) => (
              <li key={s} className="text-center">
                <div className="relative mb-2 flex items-center justify-center">
                  <span className={`absolute inset-x-0 top-1/2 h-0.5 ${i < app.stage ? 'bg-primary-500' : 'bg-stroke-3'}`} />
                  <span className={`relative flex size-8 items-center justify-center rounded-full text-tagline-3 font-medium ring-4 ring-white ${i < app.stage ? 'bg-primary-500 text-white' : i === app.stage ? 'bg-ns-green text-secondary' : 'bg-background-4 text-secondary/50'}`}>{i < app.stage ? <Check className="size-4" /> : i + 1}</span>
                </div>
                <p className="text-[11px] text-secondary/70 leading-tight">{s}</p>
              </li>
            ))}
          </ol>
          <div className="bg-ns-green-light mt-5 flex items-center gap-3 rounded-2xl p-3.5">
            <Sparkles className="size-5 text-[#3f6b00]" />
            <p className="text-tagline-2 !text-secondary">Next: {app.next}</p>
          </div>
        </Card>

        {/* Daily plan */}
        <Card>
          <CardHeader title="Today's practice plan" sub={`${done.length} of ${PLAN.length} done`} action={<Ring value={progress} size={52} stroke={6} label={`${progress}%`} />} />
          <ul className="space-y-2.5">
            {PLAN.map((p, i) => {
              const on = done.includes(i);
              return (
                <li key={p}>
                  <button onClick={() => setDone((d) => (on ? d.filter((x) => x !== i) : [...d, i]))} className={`text-tagline-2 flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-all ${on ? 'border-transparent bg-ns-green-light' : 'border-stroke-3 hover:border-primary-300'}`}>
                    <span className={`flex size-5 items-center justify-center rounded-full border ${on ? 'border-[#7bc31a] bg-[#7bc31a] text-white' : 'border-stroke-3'}`}>{on && <Check className="size-3" />}</span>
                    <span className={on ? 'text-secondary/50 line-through' : 'text-secondary'}>{p}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Skill-gap radar" sub="Target: Backend Engineer" />
          <HBars items={[
            { label: 'Data structures', value: 92 }, { label: 'System design', value: 64, color: '#2cc4d0' },
            { label: 'Spring Boot', value: 71, color: '#7bc31a' }, { label: 'Docker & K8s', value: 38, color: '#e8590c' },
            { label: 'SQL tuning', value: 80, color: '#864ffe' },
          ]} />
          <Btn variant="ghost" className="mt-5 w-full">Open personalised roadmap <ArrowRight className="size-4" /></Btn>
        </Card>

        <Card>
          <CardHeader title="Campus leaderboard" sub="Practice points, this month" action={<Trophy className="text-primary-500 size-5" />} />
          <ul className="space-y-2">
            {LEADERS.map((l, i) => (
              <li key={l.name} className={`flex items-center gap-3 rounded-2xl p-2.5 ${l.me ? 'bg-primary-50' : ''}`}>
                <span className="text-tagline-3 w-5 text-center font-medium">{i + 1}</span>
                <Avatar name={l.name} size="sm" />
                <div className="flex-1 leading-tight"><p className="text-tagline-2 text-secondary font-medium">{l.name}</p><p className="text-[11px]">{l.college}</p></div>
                <span className="text-tagline-3 text-secondary font-medium">{l.pts.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="from-secondary to-background-9 bg-gradient-to-br !border-0">
          <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-2xl bg-white/10 text-ns-green"><Bot className="size-5" /></span><div><p className="text-tagline-1 font-medium text-white">Syllabus Copilot</p><p className="text-tagline-3 !text-white/60">Your AI career mentor</p></div></div>
          <div className="mt-5 space-y-3">
            {['Add a Docker project to lift your Google match from 94% to 97%.', 'Your STAR answers are strong. Practise 2 follow-up questions on concurrency.', 'Atlassian closes in 5 days. Tailor your resume in one click.'].map((m) => (
              <p key={m} className="text-tagline-2 rounded-2xl bg-white/8 p-3 !text-white/85">{m}</p>
            ))}
          </div>
          <Btn variant="dark" className="mt-5 w-full !bg-ns-green !text-secondary hover:!bg-white">Ask Copilot</Btn>
        </Card>
      </div>
    </div>
  );
}
