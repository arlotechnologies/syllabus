'use client';

import { useState } from 'react';
import type { Startup } from './directory';

const assets: Record<string, string> = {
  "apollo-micro-systems": "https://www.apollo-micro.com/assets/ams-logo.png",
  "brokenatom": "https://wwwv4.brokenatom.io/favicon.svg",
  "buildwright": "https://www.buildwrightconstructions.com/static/images/logo/logo.svg",
  "ctrls-datacenters": "https://www.ctrls.com/wp-content/uploads/2024/02/favicon.ico",
  "donatekart": "https://donatekart.com/_next/static/images/logo-1e9d10b453fbdcdcb6cf30656e3b46b3.svg",
  "flyo-ai": "https://www.flyo.ai/favicon.ico?favicon.2cpg6-esntmuk.ico",
  "healthsignz": "https://www.healthsignz.com/favicon.ico",
  "homeground": "https://www.homegroundapp.com/favicon.svg",
  "jocata": "https://www.jocata.com/Logo-favicon.png",
  "kalyan-group": "https://static.wixstatic.com/media/6685d7_75f7e4f954a34e558fa2bb943b0a8008~mv2.png/v1/fill/w_166,h_166,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/6685d7_75f7e4f954a34e558fa2bb943b0a8008~mv2.png",
  "leafcraft": "https://leafcraft.co/lcs.svg",
  "leap-india-food-and-logistics": "https://www.leapindia.net/sites/default/files/shared%20image.jpeg",
  "lentra": "https://lentra.ai/img/favicon.ico",
  "linkedinspire": "https://media.licdn.com/dms/image/v2/D560BAQGNAu6Z8iIeKQ/company-logo_200_200/B56Zk5of5oIsAI-/0/1757608545924?e=1789603200&v=beta&t=kUnuhbgr0VpwDitbcqXDNTfjayZ21FupgarUAL1-t40",
  "algohire-ai": "https://framerusercontent.com/images/pbEkijAxruUaPe6uo3o7bYTujYU.png"
};

export function logoUrl(company: Pick<Startup, 'slug' | 'website'>) {
  const domain = company.website ? new URL(company.website).hostname : '';
  return assets[company.slug] || (domain && 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(domain) + '&sz=128');
}

export default function CompanyLogo({ company }: { company: Pick<Startup, 'name' | 'slug' | 'website' | 'color'> }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl(company);
  const initials = company.name.split(/\s+/).map((word) => word[0]).join('').slice(0, 2);
  return <span className="startup-monogram" data-color={company.color} aria-hidden="true">
    {src && !failed ? (
      <img src={src} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer"
        style={{ width: '100%', height: '100%', objectFit: 'contain', background: 'white', borderRadius: 'inherit', padding: 4 }}
        onLoad={(event) => { if (event.currentTarget.naturalWidth <= 16) { setFailed(true); } }}
        onError={() => setFailed(true)} />
    ) : initials}
  </span>;
}
