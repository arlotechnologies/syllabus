'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import { divIcon } from 'leaflet';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';

const center: [number, number] = [17.4483, 78.3742];
const icon = divIcon({ className: 'startup-pin', html: '<span></span>', iconSize: [30, 30], iconAnchor: [15, 15] });

function PickOnClick({ onPick, coordinates }: { coordinates?: [number, number]; onPick: (position: [number, number]) => void }) {
  const map = useMapEvents({ click: ({ latlng }) => onPick([latlng.lat, latlng.lng]) });
  const lat = coordinates?.[0];
  const lng = coordinates?.[1];
  useEffect(() => {
    if (lat && lng) {map.setView([lat,lng], Math.max(15,map.getZoom()));}
  }, [map,lat,lng]);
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
      <PickOnClick coordinates={coordinates} onPick={onPick} />
      {coordinates && <Marker position={coordinates} icon={icon} title="Proposed office pin" alt="Proposed office pin" />}
    </MapContainer>
  </div>;
}
