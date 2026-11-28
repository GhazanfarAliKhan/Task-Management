import { statusLabel } from '../utils/format';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 ring-rose-200',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  Low: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};
const STATUS_STYLES = {
  pending: 'bg-slate-100 text-slate-700 ring-slate-200',
  'in-progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};
const base = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset';

export const PriorityBadge = ({ priority }) => (
  <span className={`${base} ${PRIORITY_STYLES[priority]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {priority}
  </span>
);

export const StatusBadge = ({ status }) => (
  <span className={`${base} ${STATUS_STYLES[status]}`}>{statusLabel(status)}</span>
);
