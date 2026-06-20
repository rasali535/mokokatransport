"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix Leaflet's default icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

const customBusIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3448/3448339.png",
  iconSize: [38, 38],
  iconAnchor: [19, 38],
  popupAnchor: [0, -38],
});

export default function MapTrackerComponent({ trips }: { trips: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="w-full h-full bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center">Loading map...</div>;

  // Default center to Botswana (Gaborone) if no trips
  const center: [number, number] = trips.length > 0 && trips[0].currentLat 
    ? [trips[0].currentLat, trips[0].currentLng] 
    : [-24.6282, 25.9231];

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
      <MapContainer center={center} zoom={7} className="w-full h-full">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {trips.map((trip) => {
          if (!trip.currentLat || !trip.currentLng) return null;
          return (
            <Marker key={trip.id} position={[trip.currentLat, trip.currentLng]} icon={customBusIcon}>
              <Popup>
                <div className="font-sans">
                  <h3 className="font-bold text-orange-600">{trip.route.origin} → {trip.route.destination}</h3>
                  <p className="text-sm mt-1">Bus: <strong>{trip.bus.plateNumber}</strong></p>
                  <p className="text-xs text-slate-500 mt-1">
                    Last updated: {trip.lastLocationUpdate ? new Date(trip.lastLocationUpdate).toLocaleTimeString() : 'Unknown'}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
