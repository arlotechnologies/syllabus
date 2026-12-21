import type { Startup } from './directory';

const areas = {
  'HITEC City': [17.4476, 78.3772],
  Gachibowli: [17.4449, 78.3484],
  'Financial District': [17.4119, 78.3404],
  Madhapur: [17.4483, 78.3915],
  Raidurg: [17.4294, 78.3916],
  Kondapur: [17.4622, 78.3568],
  'Jubilee Hills': [17.4322, 78.4071],
  'Banjara Hills': [17.4164, 78.4347],
} satisfies Record<string, [number, number]>;

type NewCompany = Pick<Startup, 'slug' | 'name' | 'sector' | 'stage' | 'website' | 'careers' | 'description'> & {
  area: keyof typeof areas;
};

// Public directory facts were checked against the cited profile pages. Summaries are written for Syllabus.
// Neighbourhood coordinates are approximate and never imply a street address.
const companies: NewCompany[] = [
  { slug: 'banyan-nation', name: 'Banyan Nation', area: 'Gachibowli', sector: 'Climate technology', stage: 'Series B', website: 'https://banyannation.com/', careers: 'https://www.banyannation.com/jobs-openings/', description: 'Processes post-consumer plastic into recycled materials that manufacturers can use in new products.' },
  { slug: 'brightchamps', name: 'BrightCHAMPS', area: 'Financial District', sector: 'Education technology', stage: 'Series C', website: 'https://brightchamps.com/', careers: 'https://brightchamps.com/en-in/careers', description: 'Runs online classes for children in coding, robotics, financial literacy and communication.' },
  { slug: 'cenna', name: 'Cenna', area: 'HITEC City', sector: 'Health technology', stage: 'Seed', website: 'https://cenna.io/', careers: 'https://jobs.lever.co/cenna-systems/', description: 'Builds tools to document clinical encounters and support medical coding and billing workflows.' },
  { slug: 'cognida-ai', name: 'Cognida.ai', area: 'Gachibowli', sector: 'AI & deep tech', stage: 'Bootstrapped', website: 'https://cognida.ai/', careers: 'https://www.cognida.ai/careers/', description: 'Helps companies build data platforms and put machine learning and generative AI into production.' },
  { slug: 'deccan-ai', name: 'Deccan AI', area: 'Raidurg', sector: 'AI & deep tech', stage: 'Series A', website: 'https://deccan.ai/', careers: 'https://www.deccan.ai/open-roles', description: 'Works with human specialists to produce training data and evaluate AI models.' },
  { slug: 'deliveroo-tech', name: 'Deliveroo Tech Hub', area: 'Raidurg', sector: 'Food technology', stage: 'Established', website: 'https://deliveroo.co.uk/', careers: 'https://job-boards.greenhouse.io/deliveroo', description: 'Deliveroo’s Hyderabad engineering team works on the software behind restaurant and grocery delivery.' },
  { slug: 'dodla-dairy', name: 'Dodla Dairy', area: 'Jubilee Hills', sector: 'Consumer', stage: 'Public / IPO', website: 'https://www.dodladairy.com/', careers: 'https://dodladairy.com/careers/', description: 'Collects and processes milk for retail dairy products including curd, paneer and ice cream.' },
  { slug: 'freehand', name: 'Freehand', area: 'Kondapur', sector: 'AI & deep tech', stage: 'Series B', website: 'https://www.freehand.ai/', careers: 'https://www.freehand.ai/career', description: 'Develops software that helps finance and logistics teams reconcile supplier invoices and freight charges.' },
  { slug: 'grabon', name: 'GrabOn', area: 'Gachibowli', sector: 'E-commerce', stage: 'Bootstrapped', website: 'https://www.grabon.in/', careers: 'https://www.grabon.in/careers/', description: 'Operates a marketplace where shoppers can find coupon codes and offers from online merchants.' },
  { slug: 'heizen', name: 'Heizen', area: 'Financial District', sector: 'AI & deep tech', stage: 'Seed', website: 'https://www.heizen.work/', careers: 'https://www.heizen.work/careers', description: 'Builds AI tools that help procurement teams compare quotes and manage supplier workflows.' },
  { slug: 'highradius', name: 'HighRadius', area: 'Madhapur', sector: 'Enterprise software', stage: 'Series C', website: 'https://www.highradius.com/', careers: 'https://www.highradius.com/about/career/', description: 'Makes finance software for collections, cash application, treasury and the accounting close.' },
  { slug: 'hitwicket', name: 'Hitwicket', area: 'HITEC City', sector: 'Games', stage: 'Seed', website: 'https://hitwicket.com/', careers: 'https://hitwicket-talent.freshteam.com/jobs', description: 'Develops mobile cricket strategy games centered on team management and multiplayer competition.' },
  { slug: 'ispatialtec', name: 'iSpatial Techno Solutions', area: 'Madhapur', sector: 'IT services', stage: 'Growth', website: 'https://www.ispatialtec.com/', careers: 'https://www.ispatialtec.com/careers', description: 'Delivers geospatial software and mapping services for infrastructure, utilities and other enterprises.' },
  { slug: 'jobiak', name: 'Jobiak', area: 'Madhapur', sector: 'HR technology', stage: 'Seed', website: 'https://jobiak.ai/', careers: 'https://jobiak.ai/careers/', description: 'Helps recruiters and job boards structure job listings for discovery in search.' },
  { slug: 'kanerika', name: 'Kanerika', area: 'HITEC City', sector: 'Enterprise software', stage: 'Growth', website: 'https://kanerika.com/', careers: 'https://kanerika.zohorecruit.com/jobs/Careers/', description: 'Provides consulting and engineering for company data pipelines, analytics and automation.' },
  { slug: 'keka-hr', name: 'Keka HR', area: 'Madhapur', sector: 'HR technology', stage: 'Series A', website: 'https://www.keka.com/', careers: 'https://keka.keka.com/careers/', description: 'Makes HR software for payroll, time tracking, employee records and recruiting.' },
  { slug: 'konax-technologies', name: 'Konax Technologies', area: 'Jubilee Hills', sector: 'IT services', stage: 'Bootstrapped', website: 'https://www.konaxtechnologies.com/', careers: 'https://www.konaxtechnologies.com/careers', description: 'Works with teams on product design, branding and front-end development.' },
  { slug: 'orangeshark', name: 'OrangeShark', area: 'Gachibowli', sector: 'HR technology', stage: 'Seed', website: 'https://www.orangeshark.com/', careers: 'https://orangeshark.com/careers/', description: 'Builds applicant tracking and referral tools for hiring teams.' },
  { slug: 'ozonetel', name: 'Ozonetel', area: 'Madhapur', sector: 'Enterprise software', stage: 'Series A', website: 'https://ozonetel.com/', careers: 'https://ozonetel.com/careers', description: 'Develops cloud contact-center software for customer support and sales operations.' },
  { slug: 'paytm', name: 'Paytm', area: 'Raidurg', sector: 'Fintech', stage: 'Public / IPO', website: 'https://paytm.com/', careers: 'https://careers.paytm.com/', description: 'Provides consumer payment services and payment acceptance products for businesses.' },
  { slug: 'quantela', name: 'Quantela', area: 'HITEC City', sector: 'Enterprise software', stage: 'Series A', website: 'https://www.quantela.com/', careers: 'https://quantela.com/careers/jobs', description: 'Develops software for city operations, including traffic and public infrastructure management.' },
  { slug: 'truveta-india', name: 'Truveta', area: 'Gachibowli', sector: 'Health technology', stage: 'Series B', website: 'https://www.truveta.com/', careers: 'https://www.truveta.com/careers/', description: 'Builds infrastructure for researchers working with de-identified clinical data.' },
  { slug: 'zenoti', name: 'Zenoti', area: 'HITEC City', sector: 'Enterprise software', stage: 'Series D+', website: 'https://www.zenoti.com/', careers: 'https://job-boards.greenhouse.io/zenoti', description: 'Provides scheduling, payments and operational software for salons, spas and other wellness businesses.' },
  { slug: 'zeta-tech-hyderabad', name: 'Zeta', area: 'Raidurg', sector: 'Fintech', stage: 'Series C', website: 'https://www.zeta.tech/', careers: 'https://www.zeta.tech/in/careers', description: 'Develops core banking and card-processing infrastructure for financial institutions.' },
  { slug: 'zscaler-india', name: 'Zscaler', area: 'Financial District', sector: 'Cybersecurity', stage: 'Public / IPO', website: 'https://www.zscaler.com/', careers: 'https://www.zscaler.com/careers', description: 'Develops cloud security products and operates an engineering team in Hyderabad.' },
  { slug: 'algohire-ai', name: 'AlgoHire', area: 'Madhapur', sector: 'HR technology', stage: 'Seed', website: 'https://algohire.ai/', description: 'Builds software for candidate screening and recruitment workflows.' },
  { slug: 'acquink', name: 'Acquink', area: 'Banjara Hills', sector: 'AI & deep tech', stage: 'Seed', website: 'https://acquink.com/', description: 'Helps businesses analyze customer feedback and product reviews.' },
];

const colors = ['plum', 'blue', 'orange', 'green'];

export const sourcedCompanies: Startup[] = companies.map((company, index) => ({
  ...company,
  position: areas[company.area],
  source: 'https://hyderabadstartupsmap.lol/startups/' + company.slug,
  color: colors[index % colors.length],
}));
