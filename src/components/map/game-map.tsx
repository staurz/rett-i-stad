"use client";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icon
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const correctIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  className: "correct-pin-icon",
});

interface GameMapProps {
  onPinDrop: (lat: number, lng: number) => void;
  disabled: boolean;
  userPin?: { lat: number; lng: number } | null;
  correctPin?: { lat: number; lng: number } | null;
}

function ClickHandler({ onPinDrop, disabled }: { onPinDrop: (lat: number, lng: number) => void; disabled: boolean }) {
  useMapEvents({
    click(e) {
      if (!disabled) {
        onPinDrop(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

export function GameMap({ onPinDrop, disabled, userPin, correctPin }: GameMapProps) {
  return (
    <MapContainer
      center={[20, 0]}
      zoom={2}
      className="h-[50vh] w-full rounded-lg border"
      scrollWheelZoom
      zoomControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPinDrop={onPinDrop} disabled={disabled} />
      {userPin && <Marker position={[userPin.lat, userPin.lng]} icon={defaultIcon} />}
      {correctPin && <Marker position={[correctPin.lat, correctPin.lng]} icon={correctIcon} />}
    </MapContainer>
  );
}
