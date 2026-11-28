import {
  Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);
ChartJS.defaults.font.family = '"Plus Jakarta Sans", system-ui, sans-serif';
ChartJS.defaults.color = '#64748B';

const COLORS = { pending: '#94A3B8', progress: '#38BDF8', done: '#10B981', brand: '#5B4BDB', low: '#10B981', med: '#F59E0B', high: '#F43F5E' };
const tooltip = { backgroundColor: '#1E1B3A', padding: 10, cornerRadius: 8, titleFont: { weight: '700' } };

export function StatusChart({ byStatus }) {
  const data = {
    labels: ['Pending', 'In progress', 'Completed'],
    datasets: [{
      data: [byStatus.pending, byStatus['in-progress'], byStatus.completed],
      backgroundColor: [COLORS.pending, COLORS.progress, COLORS.done],
      borderWidth: 3, borderColor: '#fff', hoverOffset: 6,
    }],
  };
  return (
    <Doughnut data={data} options={{
      maintainAspectRatio: false, cutout: '68%',
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } }, tooltip },
    }} />
  );
}

export function PriorityChart({ byPriority }) {
  const data = {
    labels: ['Low', 'Medium', 'High'],
    datasets: [{
      data: [byPriority.Low, byPriority.Medium, byPriority.High],
      backgroundColor: [COLORS.low, COLORS.med, COLORS.high], borderRadius: 8, maxBarThickness: 48,
    }],
  };
  return (
    <Bar data={data} options={{
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#EEF0F6' }, border: { display: false } } },
    }} />
  );
}

export function TrendChart({ trend }) {
  const labels = trend.map((d) => new Date(`${d.date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }));
  const data = {
    labels,
    datasets: [
      { label: 'Created', data: trend.map((d) => d.created), borderColor: COLORS.brand, backgroundColor: 'rgba(91,75,219,.12)', fill: true, tension: 0.35, pointRadius: 3 },
      { label: 'Completed', data: trend.map((d) => d.completed), borderColor: COLORS.done, backgroundColor: 'transparent', tension: 0.35, pointRadius: 3 },
    ],
  };
  return (
    <Line data={data} options={{
      maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } }, tooltip },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#EEF0F6' }, border: { display: false } } },
    }} />
  );
}
