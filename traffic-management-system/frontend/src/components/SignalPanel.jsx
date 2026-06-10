import { signalColor } from '../utils/congestionColors';

export default function SignalPanel({ signals }) {
  const lanes = signals?.lanes ?? signals ?? [];

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Signal Status</h3>
        {signals?.emergencyMode && (
          <span className="animate-pulse rounded-full bg-red-600 px-3 py-1 text-xs font-bold">
            EMERGENCY MODE
          </span>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {lanes.map((lane) => (
          <div
            key={lane.laneId}
            className="flex items-center gap-4 rounded-lg border border-slate-700 bg-slate-800/50 p-3"
          >
            <div
              className={`h-12 w-12 rounded-full shadow-lg ${signalColor(lane.currentStatus)}`}
            />
            <div className="flex-1">
              <p className="font-medium">{lane.laneId}</p>
              <p className="text-xs text-slate-400 capitalize">{lane.currentStatus}</p>
              <p className="text-xs text-slate-500">
                Green: {lane.greenTime}s · Vehicles: {lane.vehicleCount ?? 0}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
