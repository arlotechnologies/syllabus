import {
  BrainCircuit, BriefcaseBusiness, Building2, CircuitBoard, Code2, Cog, Dna, FlaskConical,
  GraduationCap, Layers, Megaphone, Palette, Server, Users, Wifi, Zap,
} from 'lucide-react';
import type { jobCollections } from './job-types';

const icons = {
  engineering: Code2, electronics: CircuitBoard, electrical: Zap, mechanical: Cog,
  biomedical: Dna, chemical: FlaskConical, civil: Building2, 'ai-data': BrainCircuit,
  design: Palette, product: Layers, 'operations-hr': Users, 'sales-marketing': Megaphone,
  devops: Server, other: BriefcaseBusiness, freshers: GraduationCap, remote: Wifi,
} satisfies Record<keyof typeof jobCollections, typeof Code2>;

export function RoleIcon({ role }: { role: string }) {
  const Icon = icons[role as keyof typeof icons] ?? BriefcaseBusiness;
  return <Icon size={15} aria-hidden />;
}
