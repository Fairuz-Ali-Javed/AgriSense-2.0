'use client';

// ============================================================
// MapView — Leaflet.js OpenStreetMap Integration
// Client-only component (dynamic import required)
// ============================================================

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapViewProps {
  onLocationSelect: (lat: number, lng: number) => void;
  selectedLocation: { lat: number; lng: number } | null;
  sensorLocations?: Array<{ lat: number; lng: number; id: string; status: string }>;
}

export default function MapView({ onLocationSelect, selectedLocation, sensorLocations = [] }: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Initialize map centered on India
    const map = L.map(containerRef.current, {
      center: [22.5, 78.5],
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    // Custom pin icon
    const pinIcon = L.divIcon({
      className: 'custom-pin',
      html: `<div style="
        width: 32px; height: 32px;
        background: linear-gradient(135deg, #16a34a, #059669);
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
      "><div style="
        width: 10px; height: 10px;
        background: white;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    // Click to place marker
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
      }
      // Pulse animation effect
      const el = markerRef.current.getElement();
      if (el) {
        el.style.transition = 'transform 0.3s ease';
        el.style.transform = 'scale(1.3)';
        setTimeout(() => { el.style.transform = 'scale(1)'; }, 300);
      }
      onLocationSelect(parseFloat(lat.toFixed(6)), parseFloat(lng.toFixed(6)));
    });

    // Add sensor markers
    sensorLocations.forEach((sensor) => {
      const color = sensor.status === 'active' ? '#16a34a' : sensor.status === 'maintenance' ? '#f59e0b' : '#ef4444';
      const sensorIcon = L.divIcon({
        className: 'sensor-marker',
        html: `<div style="
          width: 14px; height: 14px;
          background: ${color};
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          opacity: 0.8;
        "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });

      L.marker([sensor.lat, sensor.lng], { icon: sensorIcon })
        .addTo(map)
        .bindTooltip(`Sensor: ${sensor.id} (${sensor.status})`, {
          className: 'sensor-tooltip',
        });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker when selectedLocation changes externally (e.g., GPS)
  useEffect(() => {
    if (!mapRef.current || !selectedLocation) return;

    const pinIcon = L.divIcon({
      className: 'custom-pin',
      html: `<div style="
        width: 32px; height: 32px;
        background: linear-gradient(135deg, #16a34a, #059669);
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        display: flex; align-items: center; justify-content: center;
      "><div style="
        width: 10px; height: 10px;
        background: white;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([selectedLocation.lat, selectedLocation.lng]);
    } else {
      markerRef.current = L.marker(
        [selectedLocation.lat, selectedLocation.lng],
        { icon: pinIcon }
      ).addTo(mapRef.current);
    }

    mapRef.current.flyTo([selectedLocation.lat, selectedLocation.lng], 12, {
      duration: 1.5,
    });
  }, [selectedLocation]);

  return (
    <div
      ref={containerRef}
      id="map-container"
      className="w-full h-full rounded-2xl overflow-hidden"
      style={{ minHeight: '300px' }}
    />
  );
}
