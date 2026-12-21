'use client';

import 'leaflet/dist/leaflet.css';
import { divIcon } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';

const center: [number, number] = [17.418, 78.421];
const icon = divIcon({ className: 'startup-pin', html: '<span></span>', iconSize: [30, 30], iconAnchor: [15, 15] });

function PickOnClick({ onPick }: { onPick: (position: [number, number]) => void }) {
  useMapEvents({ click: ({ latlng }) => onPick([latlng.lat, latlng.lng]) });
  return null;
}

export default function OfficePinPicker({ coordinates, onPick }: {
  coordinates?: [number, number];
  onPick: (position: [number, number]) => void;
}) {
  return <div className="startup-map startup-profile-map">
    <MapContainer aria-label="Choose an approximate Hyderabad office pin" center={center} zoom={11} scrollWheelZoom={false} className="startup-map-canvas">
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' />
      <PickOnClick onPick={onPick} />
      {coordinates && <Marker position={coordinates} icon={icon} title="Proposed office pin" alt="Proposed office pin" />}
    </MapContainer>
  </div>;
}
