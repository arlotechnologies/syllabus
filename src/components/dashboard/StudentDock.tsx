'use client';
import { BookOpen, Briefcase, Flame, LayoutDashboard, Mic, Send } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { MagneticDock, type DockItemData } from '@/components/ui/magnetic-dock';

const ITEMS = [
  { id: 'home', label: 'Dashboard', path: '/dashboard/student', Icon: LayoutDashboard },
  { id: 'jobs', label: 'Jobs', path: '/dashboard/student/jobs', Icon: Briefcase },
  { id: 'apps', label: 'Applications', path: '/dashboard/student/applications', Icon: Send },
  { id: 'interview', label: 'Mock interview', path: '/dashboard/student/mock-interview', Icon: Mic },
  { id: 'courses', label: 'Courses', path: '/dashboard/student/courses', Icon: BookOpen },
  { id: 'daily', label: 'Daily challenge', path: '/dashboard/student/daily-challenge', Icon: Flame },
];

/** Quick-launch dock for the student portal. */
const StudentDock = () => {
  const router = useRouter();
  const pathname = usePathname();
  const items: DockItemData[] = ITEMS.map(({ id, label, path, Icon }) => ({
    id, label,
    icon: <Icon className="size-1/2 text-current" strokeWidth={1.8} />,
    isActive: pathname === path,
    onClick: () => router.push(path),
  }));
  return (
    <nav aria-label="Quick launch" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3">
      <div className="pointer-events-auto max-w-full">
        <MagneticDock items={items} iconSize={44} maxScale={1.55} variant="glass" position="bottom" />
      </div>
    </nav>
  );
};

export default StudentDock;
