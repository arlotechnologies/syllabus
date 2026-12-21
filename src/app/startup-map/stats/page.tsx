import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionHeading } from '@/components/startup-map/DirectoryPages';
import { directorySlug, neighbourhoods, sectors } from '@/components/startup-map/directory';
import { directory } from '@/lib/server/startup-directory';

export const metadata: Metadata = { title: 'Hyderabad Startup Map statistics | Syllabus', alternates: { canonical: '/startup-map/stats' } };

export const dynamic = 'force-dynamic';

export default async function Page() {
  const startups = (await directory()).filter(company => !company.city || company.city === 'Hyderabad');
  const groups = [
    { label: 'Neighbourhood', path: 'areas', key: 'area', values: neighbourhoods },
    { label: 'Sector', path: 'sectors', key: 'sector', values: sectors },
  ] as const;
  return <>
    <SectionHeading label="Directory statistics" title="Hyderabad at a glance">
      Counts reflect the profiles currently listed in Syllabus.
    </SectionHeading>
    <div className="startup-stat-grid">
      {[[startups.length, 'Company profiles'], [neighbourhoods.length, 'Neighbourhoods'], [sectors.length, 'Sectors'], [startups.filter((item) => item.careers).length, 'Employer careers links']].map(([value, label]) => (
        <div className="startup-content-card startup-stat" key={label}><strong>{value}</strong><span>{label}</span></div>
      ))}
    </div>
    <div className="startup-job-grid startup-collection">
      {groups.map(({ label, path, key, values }) => <section key={key} className="startup-content-card">
        <h2>Companies by {label.toLowerCase()}</h2>
        <table className="startup-table">
          <thead><tr><th scope="col">{label}</th><th scope="col">Profiles</th></tr></thead>
          <tbody>{values.map((value) => <tr key={value}><th scope="row"><Link href={'/startup-map/' + path + '/' + directorySlug(value)}>{value}</Link></th><td>{startups.filter((item) => item[key] === value).length}</td></tr>)}</tbody>
        </table>
      </section>)}
    </div>
  </>;
}
