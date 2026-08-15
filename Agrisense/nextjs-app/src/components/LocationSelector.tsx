'use client';

// ============================================================
// LocationSelector — GPS + Map selector with state management
// ============================================================

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Language, LocationData } from '@/lib/types';
import { translations } from '@/lib/i18n';
import { MOCK_SENSORS } from '@/lib/mock-data';

// Dynamic import for Leaflet (no SSR)
const MapView = dynamic(() => import('./MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 sm:h-96 bg-zinc-900/60 rounded-2xl animate-pulse flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

interface LocationSelectorProps {
  onLocationSelected: (location: LocationData) => void;
  lang: Language;
}

export default function LocationSelector({ onLocationSelected, lang }: LocationSelectorProps) {
  const t = translations[lang];
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [selectedLoc, setSelectedLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [showMap, setShowMap] = useState(false);

  const handleGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError(t.gpsError);
      return;
    }

    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: parseFloat(position.coords.latitude.toFixed(6)),
          lng: parseFloat(position.coords.longitude.toFixed(6)),
        };
        setSelectedLoc(loc);
        setIsLocating(false);
        onLocationSelected(loc);
      },
      (error) => {
        setIsLocating(false);
        console.error('GPS error:', error);
        setGpsError(t.gpsError);
        setShowMap(true); // Fallback to map
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, [onLocationSelected, t.gpsError]);

  const handleMapSelect = useCallback(
    (lat: number, lng: number) => {
      const loc = { lat, lng };
      setSelectedLoc(loc);
      onLocationSelected(loc);
    },
    [onLocationSelected]
  );

  const sensorMarkers = MOCK_SENSORS.map((s) => ({
    lat: s.location.lat,
    lng: s.location.lng,
    id: s.sensorId,
    status: s.status,
  }));

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Hero section */}
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
            {lang === 'hi' ? 'IoT सेंसर नेटवर्क' : 'IoT Sensor Network'}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
          {t.appName.split(' ').map((word, i) => (
            <span key={i}>
              {i === 0 ? (
                <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  {word}
                </span>
              ) : (
                <span> {word}</span>
              )}
            </span>
          ))}
        </h1>
        <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto">
          {t.tagline}
        </p>
      </div>

      {/* GPS Button — prominent on mobile */}
      <div className="flex flex-col items-center gap-4 mb-6">
        <button
          id="locate-btn"
          onClick={handleGPS}
          disabled={isLocating}
          className="group relative w-full sm:w-auto px-8 py-5 sm:py-4 rounded-2xl sm:rounded-xl
            bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400
            text-white font-bold text-lg sm:text-base
            shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40
            transition-all duration-300 hover:scale-[1.02]
            disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100
            flex items-center justify-center gap-3"
        >
          {isLocating ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              {t.locating}
            </>
          ) : (
            <>
              <span className="text-2xl sm:text-xl">📍</span>
              {t.locateMyLand}
            </>
          )}

          {/* Pulse ring animation */}
          {!isLocating && (
            <span className="absolute inset-0 rounded-2xl sm:rounded-xl border-2 border-emerald-400 animate-ping-slow opacity-30" />
          )}
        </button>

        <p className="text-sm text-zinc-500">
          {t.tapToLocate}
        </p>

        {/* GPS error message */}
        {gpsError && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
            <span>⚠️</span>
            {gpsError}
          </div>
        )}
      </div>

      {/* Map toggle for desktop or GPS fallback */}
      {!showMap && (
        <button
          onClick={() => setShowMap(true)}
          className="mx-auto flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400 transition-colors mb-4"
        >
          <span>🗺️</span>
          {t.clickOnMap}
        </button>
      )}

      {/* Map section */}
      {showMap && (
        <div className="animate-fade-in">
          <div className="h-[300px] sm:h-[450px] lg:h-[500px] rounded-2xl overflow-hidden border border-zinc-800/60 shadow-2xl">
            <MapView
              onLocationSelect={handleMapSelect}
              selectedLocation={selectedLoc}
              sensorLocations={sensorMarkers}
            />
          </div>
          <p className="text-center text-xs text-zinc-500 mt-3">
            {t.clickOnMap}  •  🟢 {lang === 'hi' ? 'सक्रिय सेंसर' : 'Active Sensor'}  •  🔴 {lang === 'hi' ? 'ऑफ़लाइन' : 'Offline'}  •  🟡 {lang === 'hi' ? 'रखरखाव' : 'Maintenance'}
          </p>
        </div>
      )}

      {/* Selected coordinates display */}
      {selectedLoc && (
        <div className="mt-4 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/60 border border-zinc-700/40 text-sm text-zinc-300">
            📌 {selectedLoc.lat.toFixed(4)}°N, {selectedLoc.lng.toFixed(4)}°E
          </span>
        </div>
      )}
    </div>
  );
}
