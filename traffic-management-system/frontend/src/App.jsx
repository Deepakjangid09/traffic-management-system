import { useEffect, useState } from 'react';
import {
  getLiveTraffic,
  getTrafficStats,
  getSignalStatus,
  getAlerts,
  acknowledgeAlert,
  predictTraffic,
} from './services/api';
import { useSocket } from './hooks/useSocket';
import StatCard from './components/StatCard';
import LiveFeed from './components/LiveFeed';
import SignalPanel from './components/SignalPanel';
import AlertsPanel from './components/AlertsPanel';
import TrafficMap from './components/TrafficMap';
import { CongestionChart, VehicleBarChart, PredictionChart } from './components/TrafficChart';
import { congestionColor } from './utils/congestionColors';

const INTERSECTION_ID = 'INT-001';

export default function App() {
  const { connected, traffic, signals: liveSignals, alerts: liveAlerts, emergency, congestion } = useSocket();
  const [lanes, setLanes] = useState([]);
  const [signals, setSignals] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState([]);
  const [prediction, setPrediction] = useState(null);

  const loadData = async () => {
    try {
      const [liveRes, statsRes, sigRes, alertRes] = await Promise.all([
        getLiveTraffic(INTERSECTION_ID),
        getTrafficStats(INTERSECTION_ID),
        getSignalStatus(INTERSECTION_ID),
        getAlerts({ limit: 10 }),
      ]);
      setLanes(liveRes.data.lanes || []);
      setStats(statsRes.data.stats || []);
      setSignals(sigRes.data.signals?.[0] || null);
      setAlerts(alertRes.data.alerts || []);

      const counts = (statsRes.data.stats || []).map((s) => s.totalVehicles || 30);
      if (counts.length) {
        const pred = await predictTraffic(counts.slice(-24));
        setPrediction(pred.data);
      }
    } catch (err) {
      console.warn('Load error:', err.message);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (traffic) loadData();
  }, [traffic]);

  useEffect(() => {
    if (liveSignals) setSignals(liveSignals);
  }, [liveSignals]);

  useEffect(() => {
    if (liveAlerts?.length) setAlerts((prev) => [...liveAlerts, ...prev].slice(0, 15));
  }, [liveAlerts]);

  const displayLanes = lanes.length ? lanes : signals?.lanes || [];
  const totalVehicles = displayLanes.reduce((s, l) => s + (l.vehicleCount || 0), 0);
  const maxCongestion = displayLanes.reduce(
    (max, l) => Math.max(max, l.congestionScore || 0),
    0
  );
  const congestionLevel =
    congestion?.congestionLevel ||
    (maxCongestion >= 75 ? 'Critical' : maxCongestion >= 50 ? 'High' : maxCongestion >= 25 ? 'Medium' : 'Low');

  const handleAck = async (id) => {
    await acknowledgeAlert(id);
    loadData();
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              AI Traffic Management System
            </h1>
            <p className="text-xs text-slate-500">Real-time congestion control & signal optimization</p>
          </div>
          <div className="flex items-center gap-4">
            <span
              className={`rounded-full border px-3 py-1 text-sm font-medium ${congestionColor(congestionLevel)}`}
            >
              {congestionLevel} Congestion
            </span>
            <span className={`text-xs ${connected ? 'text-green-400' : 'text-red-400'}`}>
              {connected ? '● Live' : '○ Offline'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 space-y-6">
        {emergency && (
          <div className="rounded-xl border border-red-500 bg-red-950/50 p-4 animate-pulse">
            <p className="font-bold text-red-400">🚨 Emergency Vehicle Detected</p>
            <p className="text-sm text-red-200">Route prioritized — signals in emergency mode</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Vehicles" value={totalVehicles} icon="🚗" accent="cyan" />
          <StatCard title="Congestion Score" value={maxCongestion} subtitle={congestionLevel} icon="📊" accent="orange" />
          <StatCard title="Active Lanes" value={displayLanes.length} icon="🛣️" accent="green" />
          <StatCard
            title="Alerts"
            value={alerts.filter((a) => !a.acknowledged).length}
            subtitle="unacknowledged"
            icon="🔔"
            accent="red"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <LiveFeed />
          </div>
          <SignalPanel signals={signals} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="mb-3 font-semibold">Lane Vehicle Count</h3>
            <VehicleBarChart lanes={displayLanes} />
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h3 className="mb-3 font-semibold">24h Congestion Analytics</h3>
            <CongestionChart stats={stats} />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border border-slate-700 bg-slate-900 p-4 min-h-[360px]">
            <h3 className="mb-3 font-semibold">Real-Time Map Monitoring</h3>
            <div className="h-80">
              <TrafficMap signals={signals} lanes={displayLanes} emergency={emergency} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <h3 className="mb-3 font-semibold">LSTM Prediction</h3>
              {prediction ? (
                <>
                  <p className="text-xs text-slate-400 mb-2">
                    Trend: {prediction.trend} · Peak: +{prediction.peakHour}h ·{' '}
                    {prediction.predictedCongestion}
                  </p>
                  <PredictionChart forecast={prediction.forecast} />
                </>
              ) : (
                <p className="text-sm text-slate-500">Loading predictions...</p>
              )}
            </div>
            <AlertsPanel alerts={alerts} onAcknowledge={handleAck} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="mb-3 font-semibold">Lane Statistics</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-400 border-b border-slate-700">
                  <th className="pb-2 pr-4">Lane</th>
                  <th className="pb-2 pr-4">Vehicles</th>
                  <th className="pb-2 pr-4">Congestion</th>
                  <th className="pb-2 pr-4">Occupancy</th>
                  <th className="pb-2">Wait Time</th>
                </tr>
              </thead>
              <tbody>
                {displayLanes.map((lane) => (
                  <tr key={lane.laneId} className="border-b border-slate-800">
                    <td className="py-2 font-medium">{lane.laneId}</td>
                    <td className="py-2">{lane.vehicleCount ?? 0}</td>
                    <td className="py-2">
                      <span className={`rounded px-2 py-0.5 text-xs border ${congestionColor(lane.congestionLevel)}`}>
                        {lane.congestionLevel} ({lane.congestionScore ?? 0})
                      </span>
                    </td>
                    <td className="py-2">{lane.laneOccupancyPercent?.toFixed?.(0) ?? lane.laneOccupancyPercent ?? 0}%</td>
                    <td className="py-2">{lane.averageWaitingTime?.toFixed?.(0) ?? lane.averageWaitingTime ?? 0}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-600">
        AI-Powered Traffic Management · YOLOv8 · TensorFlow LSTM · Socket.io · MongoDB
      </footer>
    </div>
  );
}
