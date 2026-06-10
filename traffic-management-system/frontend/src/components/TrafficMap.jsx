import { useCallback, useEffect, useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Circle, Polyline } from '@react-google-maps/api';

const CENTER = { lat: 28.614, lng: 77.2092 };
const MAP_STYLE = { width: '100%', height: '100%', borderRadius: '0.75rem' };

export default function TrafficMap({ signals, lanes, emergency }) {
  const rawApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const apiKey = rawApiKey && rawApiKey !== 'your_google_maps_api_key' ? rawApiKey : undefined;
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: apiKey,
    id: 'google-map-script',
  });
  const [map, setMap] = useState(null);

  const onLoad = useCallback((m) => setMap(m), []);
  const onUnmount = useCallback(() => setMap(null), []);

  useEffect(() => {
    if (!map) return;
    const interval = setInterval(() => {
      map.panTo(CENTER);
    }, 1000);
    return () => clearInterval(interval);
  }, [map]);

  if (!apiKey) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-6 text-center text-slate-400">
        <div>
          <p className="text-lg font-medium">Google Maps</p>
          <p className="mt-2 text-sm">Set VITE_GOOGLE_MAPS_API_KEY in .env to enable the live map.</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-left text-xs">
            {(lanes || []).map((l) => (
              <div key={l.laneId} className="rounded border border-slate-600 p-2">
                {l.laneId}: {l.congestionLevel || '—'} ({l.vehicleCount ?? 0} vehicles)
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-6 text-center text-slate-400">
        <div>
          <p className="text-lg font-medium">Google Maps failed to load</p>
          <p className="mt-2 text-sm">Check your VITE_GOOGLE_MAPS_API_KEY value and network connection.</p>
          <p className="mt-2 text-xs text-slate-500">{loadError.message}</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return <div className="flex h-80 items-center justify-center text-slate-500">Loading map...</div>;
  }

  const density = (lanes || []).map((l, i) => ({
    lat: CENTER.lat + (i - 1.5) * 0.001,
    lng: CENTER.lng + (i % 2 ? 0.001 : -0.001),
    count: l.vehicleCount || 0,
    level: l.congestionLevel,
  }));

  return (
    <GoogleMap mapContainerStyle={MAP_STYLE} center={CENTER} zoom={16} onLoad={onLoad} onUnmount={onUnmount}>
      <Marker position={CENTER} title="Main Intersection" />
      {density.map((d, i) => (
        <Circle
          key={i}
          center={{ lat: d.lat, lng: d.lng }}
          radius={80 + d.count * 3}
          options={{
            fillColor: d.level === 'Critical' ? '#ef4444' : d.level === 'High' ? '#f97316' : '#22c55e',
            fillOpacity: 0.35,
            strokeWeight: 1,
          }}
        />
      ))}
      {emergency && (
        <Polyline
          path={[CENTER, { lat: CENTER.lat + 0.003, lng: CENTER.lng }]}
          options={{ strokeColor: '#ef4444', strokeWeight: 4 }}
        />
      )}
    </GoogleMap>
  );
}
