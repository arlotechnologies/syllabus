'use client';

import 'leaflet/dist/leaflet.css';
import { divIcon, latLngBounds, CRS, latLng } from 'leaflet';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import CompanyLogo, { logoUrl } from './CompanyLogo';
import type { Startup } from './directory';

const center: [number, number] = [17.404, 78.407];

function PositionMap({ records, selected }: { records: Startup[]; selected?: Startup }) {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    const positions = records.flatMap((item) => item.position ? [item.position] : []);
    if (selected?.position) {
      map.setView(selected.position, Math.max(map.getZoom(), 13), { animate: false });
    } else if (positions.length) {
      map.fitBounds(latLngBounds(positions), { padding: [44, 44], maxZoom: 13, animate: false });
    } else {
      map.setView(center, 11, { animate: false });
    }
  }, [map, records, selected]);
  return null;
}

function ZoomObserver({ onZoom }: { onZoom: (zoom: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  useEffect(() => { onZoom(map.getZoom()); }, [map, onZoom]);
  return null;
}

export default function StartupMap({ records, selected, onSelect }: {
  records: Startup[]; selected?: Startup; onSelect: (slug: string) => void;
}) {
  const [tileError, setTileError] = useState(false);
  const [zoom, setZoom] = useState(11);
  const groups = new Map<string, Startup[]>();
  for (const company of records) {
    if (!company.position) { continue; }
    const point = CRS.EPSG3857.latLngToPoint(latLng(company.position), zoom);
    const key = company.slug === selected?.slug ? 'selected' : zoom >= 16
      ? company.position.join(',')
      : Math.floor(point.x / 44) + ':' + Math.floor(point.y / 44);
    const group = groups.get(key) ?? [];
    group.push(company);
    groups.set(key, group);
  }

  return (
    <>
      <MapContainer aria-label="Startup neighbourhood map" center={center} zoom={11} scrollWheelZoom={records.length > 1} className="startup-map-canvas">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          eventHandlers={{ tileerror: () => setTileError(true), tileload: () => setTileError(false) }}
        />
        <ZoomObserver onZoom={setZoom} />
        <PositionMap records={records} selected={selected} />
        {[...groups].map(([position, companies]) => {
          const first = companies[0];
          if (!first.position) { return null; }
          const active = companies.some((company) => company.slug === selected?.slug);
          const grouped = companies.length > 1;
          const label = grouped ? companies.length + ' nearby companies' : first.name;
          const size = active || grouped ? 36 : 30;
          const marker = document.createElement('span');
          if (grouped) { marker.textContent = String(companies.length); marker.className = 'startup-count'; }
          else {
            marker.textContent = first.name.slice(0, 2);
            const src = logoUrl(first);
            if (src) {
              const image = document.createElement('img');
              image.alt = '';
              image.referrerPolicy = 'no-referrer';
              image.onerror = () => { marker.textContent = first.name.slice(0, 2); };
              image.onload = () => { if (image.naturalWidth > 16) { marker.replaceChildren(image); } };
              image.src = src;
            }
          }
          const icon = divIcon({
            className: 'startup-pin' + (active ? ' startup-pin-active' : ''),
            html: marker,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          });
          return <Marker key={position} position={first.position} icon={icon} title={label} alt={label}
            eventHandlers={grouped ? undefined : { click: () => onSelect(first.slug) }}>
            <Tooltip direction="top" offset={[0, -14]}>{label}</Tooltip>
            {grouped && <Popup><div className="startup-pin-group">
              <strong>{label}</strong>
              {companies.map((company) => <button type="button" key={company.slug} onClick={(event) => {
                event.currentTarget.closest('.leaflet-popup')?.querySelector<HTMLButtonElement>('.leaflet-popup-close-button')?.click();
                onSelect(company.slug);
              }}><CompanyLogo company={company} />{company.name}</button>)}
            </div></Popup>}
          </Marker>;
        })}
      </MapContainer>
      {tileError && <div className="startup-map-warning" role="status">Some base map tiles are unavailable. The directory and startup pins still work.</div>}
    </>
  );
}
