import { useEffect, useState } from 'react';
import { getLatestDetection } from '../services/api';

export default function LiveFeed() {
  const [frame, setFrame] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFrame = async () => {
      try {
        const { data } = await getLatestDetection();
        if (data.frame) setFrame(`data:image/jpeg;base64,${data.frame}`);
        setError(null);
      } catch {
        setError('AI service offline — showing placeholder');
      }
    };
    fetchFrame();
    const interval = setInterval(fetchFrame, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
        <h3 className="font-semibold">Live CCTV Feed</h3>
        <span className="flex items-center gap-2 text-xs text-green-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
          YOLOv8 Detection
        </span>
      </div>
      <div className="relative aspect-video bg-slate-950">
        {frame ? (
          <img src={frame} alt="Live traffic feed" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-500">
            <div className="text-center">
              <p className="text-4xl mb-2">📹</p>
              <p>{error || 'Connecting to camera stream...'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
