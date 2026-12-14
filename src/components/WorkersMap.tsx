import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useLanguage } from '../context/LanguageContext';

interface MapWorker {
  id: number;
  full_name: string;
  village: string;
  district: string;
  daily_wage: number;
  latitude: number;
  longitude: number;
  availability_status: string;
}

interface WorkersMapProps {
  workers: MapWorker[];
  centerLat?: number;
  centerLng?: number;
  heightClass?: string;
}

export function WorkersMap({
  workers,
  centerLat = 18.52,
  centerLng = 74.55,
  heightClass = 'h-[420px]',
}: WorkersMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!containerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current).setView([centerLat, centerLng], 8);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;
    // Clear existing circle markers/layers except tileLayer
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    const bounds: Array<[number, number]> = [];
    for (const w of workers) {
      const lat = Number(w.latitude);
      const lng = Number(w.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
      bounds.push([lat, lng]);

      const color = w.availability_status === 'booked' ? '#dc2626' : w.availability_status === 'pending' ? '#d97706' : '#15803d';

      // Approximate village radius circle (privacy-safe: never exact home address)
      L.circle([lat, lng], {
        radius: 2500,
        color,
        fillColor: color,
        fillOpacity: 0.2,
        weight: 2,
      })
        .bindPopup(
          `<div style="min-width:170px;font-family:inherit;">
            <strong style="font-size:14px;color:#0f172a;">${w.full_name}</strong><br/>
            <span style="font-size:12px;color:#475569;">${w.village}, ${w.district}</span><br/>
            <strong style="color:#15803d;">₹${w.daily_wage} / day</strong><br/>
            <a href="/workers/${w.id}" style="display:inline-block;margin-top:6px;padding:4px 10px;background:#15803d;color:#fff;border-radius:6px;text-decoration:none;font-size:12px;font-weight:700;">${t.workers.viewProfile}</a>
          </div>`
        )
        .addTo(map);
    }

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
    }
  }, [workers, centerLat, centerLng, t.workers.viewProfile]);

  useEffect(() => {
    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="space-y-2">
      <div ref={containerRef} className={`w-full rounded-2xl border border-emerald-200 overflow-hidden shadow-xs ${heightClass}`} />
      <p className="text-xs text-slate-600">{t.workers.approxLocationNote}</p>
    </div>
  );
}
