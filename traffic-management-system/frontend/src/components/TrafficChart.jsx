import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8' } },
  },
  scales: {
    x: { ticks: { color: '#64748b' }, grid: { color: '#1e293b' } },
    y: { ticks: { color: '#64748b' }, grid: { color: '#1e293b' } },
  },
};

export function CongestionChart({ stats }) {
  const hours = [...new Set(stats?.map((s) => s._id?.hour) ?? [])].sort((a, b) => a - b);
  const data = {
    labels: hours.map((h) => `${h}:00`),
    datasets: [
      {
        label: 'Avg Congestion',
        data: hours.map((h) => {
          const items = stats?.filter((s) => s._id?.hour === h) ?? [];
          return items.length
            ? items.reduce((a, b) => a + b.avgCongestion, 0) / items.length
            : 0;
        }),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6,182,212,0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="h-64">
      <Line data={data} options={chartOptions} />
    </div>
  );
}

export function VehicleBarChart({ lanes }) {
  const data = {
    labels: lanes?.map((l) => l.laneId) ?? [],
    datasets: [
      {
        label: 'Vehicles',
        data: lanes?.map((l) => l.vehicleCount) ?? [],
        backgroundColor: ['#22c55e', '#eab308', '#f97316', '#ef4444'],
      },
    ],
  };

  return (
    <div className="h-48">
      <Bar data={data} options={chartOptions} />
    </div>
  );
}

export function PredictionChart({ forecast }) {
  const data = {
    labels: forecast?.map((_, i) => `+${i + 1}h`) ?? [],
    datasets: [
      {
        label: 'Predicted Traffic',
        data: forecast ?? [],
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168,85,247,0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="h-48">
      <Line data={data} options={chartOptions} />
    </div>
  );
}
