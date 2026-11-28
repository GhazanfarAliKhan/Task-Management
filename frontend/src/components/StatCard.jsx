import { Link } from 'react-router-dom';

const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand', to }) {
  return (
    <Link to={to} className="card group flex items-center gap-4 p-5 transition-shadow hover:shadow-pop/40">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className="text-3xl font-extrabold leading-tight text-ink">{value}</p>
        {hint && <p className="truncate text-xs text-slate-500">{hint}</p>}
      </div>
    </Link>
  );
}
