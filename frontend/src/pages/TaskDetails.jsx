import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Pencil, RotateCcw, Tag, Trash2, Clock } from 'lucide-react';
import { taskApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import ConfirmModal from '../components/ConfirmModal';
import Spinner from '../components/Spinner';
import { STATUSES, dueLabel, formatDate, getErrorMessage, isOverdue } from '../utils/format';

const Meta = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3">
    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Icon className="h-4 w-4" /></span>
    <div><p className="text-xs font-medium text-slate-500">{label}</p><div className="text-sm font-semibold text-ink">{children}</div></div>
  </div>
);

export default function TaskDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { taskApi.get(id).then(setTask).catch((e) => setError(getErrorMessage(e))); }, [id]);

  const changeStatus = async (status) => {
    try {
      setTask(await taskApi.setStatus(id, status));
      toast.success('Status updated');
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const remove = async () => {
    setBusy(true);
    try { await taskApi.remove(id); toast.success('Task deleted'); navigate('/tasks'); }
    catch (e) { toast.error(getErrorMessage(e)); setBusy(false); }
  };

  if (error) return <div className="card mx-auto max-w-2xl p-8 text-center"><p className="font-semibold text-ink">{error}</p><Link to="/tasks" className="btn-secondary mt-4">Back to tasks</Link></div>;
  if (!task) return <Spinner />;

  const done = task.status === 'completed';
  const overdue = isOverdue(task);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/tasks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-ink"><ArrowLeft className="h-4 w-4" /> All tasks</Link>

      <article className="card p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={task.status} /><PriorityBadge priority={task.priority} />
          {overdue && <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">Overdue</span>}</div>
        <h1 className={`mt-3 break-words text-2xl font-extrabold sm:text-3xl ${done ? 'text-slate-400 line-through' : ''}`}>{task.title}</h1>

        <p className="mt-5 whitespace-pre-wrap break-words text-slate-600">{task.description || <span className="text-slate-400">No description added.</span>}</p>

        <div className="mt-7 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <Meta icon={Calendar} label="Due date"><span className={overdue ? 'text-rose-600' : ''}>{formatDate(task.dueDate)}</span> <span className="font-medium text-slate-500">· {dueLabel(task)}</span></Meta>
          <Meta icon={Tag} label="Category">{task.category}</Meta>
          <Meta icon={Clock} label="Created">{formatDate(task.createdAt)}</Meta>
          <Meta icon={CheckCircle2} label="Completed">{task.completedAt ? formatDate(task.completedAt) : '—'}</Meta>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
          {done
            ? <button className="btn-secondary" onClick={() => changeStatus('pending')}><RotateCcw className="h-4 w-4" /> Reopen</button>
            : <button className="btn-primary" onClick={() => changeStatus('completed')}><CheckCircle2 className="h-4 w-4" /> Mark as completed</button>}
          <select className="input !w-auto" value={task.status} onChange={(e) => changeStatus(e.target.value)} aria-label="Change status">
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <div className="ml-auto flex gap-2">
            <Link to={`/tasks/${task._id}/edit`} className="btn-secondary"><Pencil className="h-4 w-4" /> Edit</Link>
            <button className="btn-secondary !text-rose-600 hover:!bg-rose-50" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete</button>
          </div>
        </div>
      </article>

      <ConfirmModal open={confirm} danger loading={busy} title="Delete this task?" confirmLabel="Delete task"
        message="This can't be undone." onConfirm={remove} onCancel={() => setConfirm(false)} />
    </div>
  );
}
