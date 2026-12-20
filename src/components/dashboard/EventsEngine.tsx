'use client';
import EventsHub from './EventsHub';

export type EventType = 'Hackathon' | 'Workshop' | 'Info session' | 'Webinar' | 'Meetup' | 'Competition';
export type EventItem = { id: string; title: string; type: EventType; start: string; end: string; place: string; online: boolean; host: string; link: string; about: string; capacity: number };
export type EventsDoc = { events: EventItem[] | null };
export type Rsvps = Record<string, string[]>;
export const EVENTS_KEY = 'syllabus-events';
export const RSVP_KEY = 'syllabus-event-rsvps';

const at = (days: number, hour: number, minutes = 0, hours = 2) => {
  const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, minutes, 0, 0);
  const e = new Date(d.getTime() + hours * 3_600_000);
  return [d.toISOString(), e.toISOString()] as const;
};

/** Starter events with dates relative to today, kept for backward compatibility. */
export function defaults(): EventItem[] {
  const e = (id: string, title: string, type: EventType, d: number, h: number, dur: number, place: string, online: boolean, host: string, about: string, capacity = 0): EventItem => {
    const [start, end] = at(d, h, 0, dur);
    return { id, title, type, start, end, place, online, host, link: '', about, capacity };
  };
  return [
    e('d1', 'Campus Info Session: Learn, Build, Grow', 'Info session', 2, 11, 2, 'Seminar Hall, your college', false, 'Placement cell', 'What the placement season looks like, the eligibility rules and how to prepare.'),
    e('d2', 'Fireside chat with a hiring lead', 'Webinar', 4, 18, 1, 'Online', true, 'Syllabus', 'How hiring teams read a resume, and what separates shortlisted candidates.'),
    e('d3', 'DSA Sprint: 24-hour coding challenge', 'Competition', 6, 10, 24, 'Computer Lab 2', false, 'Coding club', 'Solve graded problems solo and climb the leaderboard.', 60),
    e('d4', 'Resume and LinkedIn clinic', 'Workshop', 9, 15, 2, 'Online', true, 'Training cell', 'Bring your resume. Get it reviewed live against an ATS checklist.', 80),
    e('d5', 'Inter-college Hackathon', 'Hackathon', 16, 9, 30, 'Innovation Centre', false, 'Student council', 'Build a working prototype in 30 hours. Teams of two to four.', 120),
    e('d6', 'Cloud Community Day', 'Meetup', 21, 10, 6, 'Online', true, 'Cloud developers group', 'Talks and hands-on labs on cloud and DevOps.'),
    e('p1', 'Aptitude bootcamp (completed)', 'Workshop', -8, 10, 3, 'Seminar Hall', false, 'Training cell', 'Quant and reasoning shortcuts for company tests.'),
  ];
}

export function Events() {
  return <EventsHub />;
}
