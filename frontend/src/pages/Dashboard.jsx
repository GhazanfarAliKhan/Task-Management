import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, ListTodo, PlusCircle, ClipboardList } from 'lucide-react';
import { taskApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import TaskItem from '../components/TaskItem';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { PriorityChart, StatusChart, TrendChart } from '../components/Charts';
import { getErrorMessage } from '../utils/format';

function CompletionRing({ percent }) {
  const r = 52, c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = setTimeout(() => setShown(percent), 80); return () => clearTimeout(t); }, [percent]);
  return (
    <div className="relative mx-auto h-40 w-40">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`${percent}% of tasks completed`}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="#EEF0F6" strokeWidth="12" />
        <circle
          cx="60" cy="60" r={r} fill="none" stroke="#5B4BDB" strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * shown) / 100} className="ring-progress"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-ink">{percent}%</span>
        <span className="text-xs text-slate-500">completed</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    taskApi.stats().then(setStats).catch((e) => setError(getErrorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const toggle = async (task) => {
    try {
      await taskApi.setStatus(task._id, task.status === 'completed' ? 'pending' : 'completed');
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  if (error) return <div className="card p-6 text-rose-700">{error}</div>;
  if (!stats) return <Spinner />;

  const { totals: t } = stats;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{greeting}, {user.name.split(' ')[0]}</h1>
          <p className="mt-1 text-slate-500">
            {t.overdue > 0 ? `${t.overdue} task${t.overdue > 1 ? 's are' : ' is'} overdue.` : t.total ? 'Nothing is overdue. Nice work.' : "You haven't added any tasks yet."}
          </p>
        </div>
        <Link to="/tasks/new" className="btn-primary"><PlusCircle className="h-4 w-4" /> New task</Link>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Summary">
        <StatCard label="Total tasks" value={t.total} hint={`${t.inProgress} in progress`} icon={ListTodo} to="/tasks" />
        <StatCard label="Completed" value={t.completed} icon={CheckCircle2} tone="green" to="/tasks?status=completed" />
        <StatCard label="Pending" value={t.pending} icon={Clock} tone="amber" to="/tasks?status=pending" />
        <StatCard label="Overdue" value={t.overdue} icon={AlertTriangle} tone="red" to="/tasks?overdue=true" />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card flex flex-col p-5">
          <h2 className="text-base font-bold">Completion rate</h2>
          <div className="my-auto py-4"><CompletionRing percent={t.completionRate} /></div>
          <p className="text-center text-sm text-slate-500">{t.completed} of {t.total} tasks done</p>
        </div>
        <div className="card p-5 lg:col-span-2">
          <h2 className="text-base font-bold">Last 7 days</h2>
          <div className="mt-3 h-64"><TrendChart trend={stats.trend} /></div>
        </div>
        <div className="card p-5">
          <h2 className="text-base font-bold">By status</h2>
          <div className="mt-3 h-60">
            {t.total ? <StatusChart byStatus={stats.byStatus} /> : <p className="pt-20 text-center text-sm text-slate-400">No data yet</p>}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-base font-bold">By priority</h2>
          <div className="mt-3 h-60">
            {t.total ? <PriorityChart byPriority={stats.byPriority} /> : <p className="pt-20 text-center text-sm text-slate-400">No data yet</p>}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="text-base font-bold">Top categories</h2>
          {stats.byCategory.length ? (
            <ul className="mt-4 space-y-3">
              {stats.byCategory.map((c) => (
                <li key={c.category}>
                  <Link to={`/tasks?category=${encodeURIComponent(c.category)}`} className="block">
                    <div className="mb-1 flex justify-between text-sm"><span className="truncate font-semibold text-ink">{c.category}</span><span>{c.count}</span></div>
                    <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${(c.count / t.total) * 100}%` }} /></div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="pt-20 text-center text-sm text-slate-400">No data yet</p>}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-base font-bold">Recent tasks</h2>
          <Link to="/tasks" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
        </div>
        {stats.recent.length ? (
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {stats.recent.map((task) => <TaskItem key={task._id} task={task} compact onToggle={toggle} />)}
          </ul>
        ) : (
          <EmptyState icon={ClipboardList} title="No tasks yet" message="Add your first task and it will show up here."
            action={<Link to="/tasks/new" className="btn-primary">Create a task</Link>} />
        )}
      </section>
    </div>
  );
}
