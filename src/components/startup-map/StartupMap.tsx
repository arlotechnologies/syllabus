'use client';

import 'leaflet/dist/leaflet.css';
import { divIcon, latLngBounds } from 'leaflet';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet';
import type { Startup } from './directory';

const center: [number, number] = [17.404, 78.407];
const pins = {
  normal: divIcon({ className: 'startup-pin', html: '<span></span>', iconSize: [28, 28], iconAnchor: [14, 14] }),
  active: divIcon({ className: 'startup-pin startup-pin-active', html: '<span></span>', iconSize: [34, 34], iconAnchor: [17, 17] }),
};

function PositionMap({ records, selected }: { records: Startup[]; selected?: Startup }) {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    if (selected) {
      map.setView(selected.position, Math.max(map.getZoom(), 13), { animate: false });
    } else if (records.length) {
      map.fitBounds(latLngBounds(records.map((item) => item.position)), { padding: [44, 44], maxZoom: 13, animate: false });
    } else {
      map.setView(center, 11, { animate: false });
    }
  }, [map, records, selected]);
  return null;
}

export default function StartupMap({ records, selected, onSelect }: {
  records: Startup[]; selected?: Startup; onSelect: (slug: string) => void;
}) {
  const [tileError, setTileError] = useState(false);
  return (
    <>
      <MapContainer aria-label="Startup neighbourhood map" center={center} zoom={11} scrollWheelZoom={false} className="startup-map-canvas">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          eventHandlers={{ tileerror: () => setTileError(true), tileload: () => setTileError(false) }}
        />
        <PositionMap records={records} selected={selected} />
        {records.map((record) => (
          <Marker key={record.slug} position={record.position} icon={record === selected ? pins.active : pins.normal}
            title={record.name} alt={record.name} eventHandlers={{ click: () => onSelect(record.slug) }}>
            <Tooltip direction="top" offset={[0, -14]}>{record.name}</Tooltip>
          </Marker>
        ))}
      </MapContainer>
      {tileError && <div className="startup-map-warning" role="status">Some base map tiles are unavailable. The directory and startup pins still work.</div>}
    </>
  );
}
