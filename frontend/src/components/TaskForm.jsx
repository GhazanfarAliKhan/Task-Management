import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { PRIORITIES, STATUSES, toDueISO, toInputDate } from '../utils/format';
import { taskApi } from '../api/services';

const PRIORITY_ACTIVE = {
  Low: 'border-emerald-500 bg-emerald-50 text-emerald-700',
  Medium: 'border-amber-500 bg-amber-50 text-amber-700',
  High: 'border-rose-500 bg-rose-50 text-rose-700',
};

const emptyForm = { title: '', description: '', priority: 'Medium', category: '', status: 'pending', dueDate: '' };

// Shared by Create Task and Edit Task.
export default function TaskForm({ initial, onSubmit, submitLabel, loading, serverErrors = {} }) {
  const [form, setForm] = useState(() =>
    initial ? { ...emptyForm, ...initial, category: initial.category === 'General' ? '' : initial.category, dueDate: toInputDate(initial.dueDate) } : emptyForm
  );
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    taskApi.categories().then(setCategories).catch(() => {});
  }, []);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.length > 100) e.title = 'Title cannot exceed 100 characters';
    if (form.description.length > 1000) e.description = 'Description cannot exceed 1000 characters';
    if (form.category.length > 40) e.category = 'Category cannot exceed 40 characters';
    if (!form.dueDate) e.dueDate = 'Pick a due date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      category: form.category.trim() || 'General',
      status: form.status,
      dueDate: toDueISO(form.dueDate),
    });
  };

  const err = (f) => errors[f] || serverErrors[f];
  const cls = (f) => `input ${err(f) ? 'input-error' : ''}`;

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-5 sm:p-7">
      <div>
        <label htmlFor="title" className="label">Title</label>
        <input id="title" className={cls('title')} value={form.title} onChange={set('title')} placeholder="e.g. Prepare quarterly report" maxLength={120} autoFocus />
        {err('title') && <p className="field-error">{err('title')}</p>}
      </div>

      <div>
        <label htmlFor="description" className="label">Description</label>
        <textarea id="description" rows={4} className={cls('description')} value={form.description} onChange={set('description')} placeholder="Add any details, links or notes" />
        <div className="mt-1 flex justify-between">
          {err('description') ? <p className="field-error !mt-0">{err('description')}</p> : <span />}
          <span className="text-xs text-slate-400">{form.description.length}/1000</span>
        </div>
      </div>

      <div>
        <span className="label">Priority</span>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Priority">
          {PRIORITIES.map((p) => (
            <button
              type="button" key={p} role="radio" aria-checked={form.priority === p}
              onClick={() => setForm((f) => ({ ...f, priority: p }))}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
                form.priority === p ? PRIORITY_ACTIVE[p] : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="label">Category</label>
          <input id="category" list="category-list" className={cls('category')} value={form.category} onChange={set('category')} placeholder="General" />
          <datalist id="category-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          {err('category') && <p className="field-error">{err('category')}</p>}
        </div>
        <div>
          <label htmlFor="dueDate" className="label">Due date</label>
          <input id="dueDate" type="date" className={cls('dueDate')} value={form.dueDate} onChange={set('dueDate')} />
          {err('dueDate') && <p className="field-error">{err('dueDate')}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="status" className="label">Status</label>
        <select id="status" className="input" value={form.status} onChange={set('status')}>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Link to="/tasks" className="btn-secondary">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
