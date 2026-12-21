export const categories = {
  engineering: 'Software & computer engineering',
  electronics: 'Electronics & communications',
  electrical: 'Electrical & power engineering',
  mechanical: 'Mechanical & manufacturing',
  biomedical: 'Biotechnology & biomedical',
  chemical: 'Chemical & process engineering',
  civil: 'Civil & structural engineering',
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

export function officeBoard(slug: string) {
  if (slug === 'india-paytm') { return 'paytm'; }
  if (slug === 'india-dozee-2') { return 'dozee'; }
  return slug;
}

export function atOffice(job: StartupJob, slug: string) {
  if (job.company !== officeBoard(slug)) { return false; }
  if (slug === 'india-paytm') { return /noida|delhi|gurugram|gurgaon/i.test(job.location); }
  if (slug === 'india-dozee-2') { return /bengaluru|bangalore/i.test(job.location); }
  return /hyderabad|secunderabad|gachibowli|madhapur|hitec city|raidurg|nanakramguda/i.test(job.location);
}
