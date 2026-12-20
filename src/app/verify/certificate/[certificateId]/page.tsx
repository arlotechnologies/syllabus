import { getCertificate } from '@/lib/server/eventsStore';
import { Award, BadgeCheck, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function VerifyCertificatePage({ params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const cert = getCertificate(certificateId);

  return (
    <main className="main-container py-28 md:py-32">
      <div className="mx-auto max-w-xl rounded-3xl border border-stroke-3 bg-white p-8 text-center shadow-1">
        {cert && cert.status === 'valid' ? (
          <div className="space-y-4">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <BadgeCheck className="size-7" />
            </span>
            <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase">Verified Authentic Certificate</p>
            <h1 className="text-heading-4 font-semibold text-secondary">{cert.eventTitle}</h1>
            <p className="text-sm text-secondary/80">
              Awarded to <strong className="text-secondary">{cert.recipientName}</strong>
            </p>
            <div className="space-y-1.5 rounded-2xl bg-[#f8fafc] p-4 text-xs text-secondary/75">
              <p className="inline-flex items-center gap-1"><Award className="size-3.5 text-blue-600" /> Type: <strong>{cert.type}</strong></p>
              <p>Issuing Organization: <strong>{cert.orgName}</strong></p>
              <p>Issued On: <strong>{cert.issuedAt}</strong></p>
              <p className="font-mono text-[11px] text-secondary/55">ID: {cert.certificateId}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-red-700">
              <ShieldAlert className="size-7" />
            </span>
            <h1 className="text-heading-5 font-semibold text-secondary">Certificate Not Found or Revoked</h1>
            <p className="text-sm text-secondary/70">
              No valid certificate matched ID <code className="font-mono font-semibold">{certificateId}</code>.
            </p>
          </div>
        )}
        <Link href="/events" className="mt-6 inline-block text-sm font-medium text-blue-700 hover:underline">
          ← Explore Syllabus Events
        </Link>
      </div>
    </main>
  );
}
