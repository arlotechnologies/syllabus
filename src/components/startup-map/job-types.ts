export const categories = {
  engineering: 'Engineering',
  'ai-data': 'AI & data',
  design: 'Design',
  product: 'Product',
  'operations-hr': 'Operations & HR',
  'sales-marketing': 'Sales & marketing',
  devops: 'DevOps',
  other: 'Other roles',
};

export type JobCategory = keyof typeof categories;

export const jobCollections = {
  ...categories,
  freshers: 'Early careers',
  remote: 'Remote',
};

export type StartupJob = {
  id: string;
  company: string;
  title: string;
  location: string;
  applyUrl: string;
  category: JobCategory;
  earlyCareer: boolean;
  remote: boolean;
  source: 'Lever' | 'Greenhouse';
};

export type JobSnapshot = {
  jobs: StartupJob[];
  feeds: Record<string, 'available' | 'unavailable'>;
};
