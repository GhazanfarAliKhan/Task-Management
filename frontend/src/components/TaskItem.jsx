import { Link } from 'react-router-dom';
import { Calendar, Check, Pencil, Tag, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from './Badges';
import { dueLabel, isOverdue } from '../utils/format';

// One row in a task list. Used on the dashboard and the All Tasks page.
export default function TaskItem({ task, onToggle, onDelete, compact = false }) {
  const done = task.status === 'completed';
  const overdue = isOverdue(task);

  return (
    <li className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/70 sm:items-center sm:gap-4 sm:px-5">
      <button
        onClick={() => onToggle(task)}
        aria-label={done ? 'Mark as pending' : 'Mark as completed'}
        aria-pressed={done}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors sm:mt-0 ${
          done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-brand-500 hover:text-brand-500'
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        <Link to={`/tasks/${task._id}`} className={`block truncate font-semibold hover:text-brand-700 ${done ? 'text-slate-400 line-through' : 'text-ink'}`}>
          {task.title}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
          <span className={`inline-flex items-center gap-1 ${overdue ? 'font-semibold text-rose-600' : ''}`}>
            <Calendar className="h-3.5 w-3.5" />
            {dueLabel(task)}
          </span>
          <span className="inline-flex items-center gap-1"><Tag className="h-3.5 w-3.5" />{task.category}</span>
          <PriorityBadge priority={task.priority} />
          {!compact && <StatusBadge status={task.status} />}
        </div>
      </div>

      {!compact && (
        <div className="flex shrink-0 items-center">
          <Link to={`/tasks/${task._id}/edit`} className="btn-icon" aria-label={`Edit ${task.title}`}><Pencil className="h-4 w-4" /></Link>
          <button className="btn-icon hover:!bg-rose-50 hover:!text-rose-600" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </li>
  );
}
