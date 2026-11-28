import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, ClipboardList, PlusCircle, Search, SearchX, X } from 'lucide-react';
import { taskApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import TaskItem from '../components/TaskItem';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { PRIORITIES, STATUSES, getErrorMessage } from '../utils/format';

const LIMIT = 8;
const SORTS = [
  { value: 'createdAt', label: 'Date created' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

// Filters live in the URL, so views can be bookmarked and dashboard cards can deep-link here.
export default function Tasks() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const get = (k, d = '') => params.get(k) || d;

  const [searchText, setSearchText] = useState(get('search'));
  const debounced = useDebounce(searchText);
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const update = useCallback((changes, resetPage = true) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      if (resetPage) next.delete('page');
      return next;
    }, { replace: true });
  }, [setParams]);

  useEffect(() => { if (debounced !== get('search')) update({ search: debounced }); }, [debounced]); // eslint-disable-line
  useEffect(() => { taskApi.categories().then(setCategories).catch(() => {}); }, []);

  const query = {
    search: get('search'), status: get('status'), priority: get('priority'), category: get('category'),
    overdue: get('overdue'), sort: get('sort', 'createdAt'), order: get('order', 'desc'), page: get('page', 1), limit: LIMIT,
  };
  const queryKey = JSON.stringify(query);

  const load = useCallback(() => {
    setLoading(true);
    const clean = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
    taskApi.list(clean).then(setData).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  }, [queryKey]); // eslint-disable-line
  useEffect(load, [load]);

  const toggle = async (task) => {
    try {
      await taskApi.setStatus(task._id, task.status === 'completed' ? 'pending' : 'completed');
      toast.success(task.status === 'completed' ? 'Task reopened' : 'Task completed');
      load();
    } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await taskApi.remove(toDelete._id);
      toast.success('Task deleted');
      setToDelete(null);
      // If we removed the last item on a page, step back one page.
      if (data.tasks.length === 1 && Number(query.page) > 1) update({ page: String(Number(query.page) - 1) }, false);
      else load();
      taskApi.categories().then(setCategories).catch(() => {});
    } catch (e) { toast.error(getErrorMessage(e)); }
    finally { setDeleting(false); }
  };

  const hasFilters = ['search', 'status', 'priority', 'category', 'overdue'].some((k) => get(k));
  const clear = () => { setSearchText(''); setParams({}, { replace: true }); };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">All tasks</h1>
          <p className="mt-1 text-slate-500">{data ? `${data.pagination.total} task${data.pagination.total === 1 ? '' : 's'}` : ' '}</p>
        </div>
        <Link to="/tasks/new" className="btn-primary"><PlusCircle className="h-4 w-4" /> New task</Link>
      </div>

      <div className="card space-y-3 p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Search by title, description or category" value={searchText} onChange={(e) => setSearchText(e.target.value)} aria-label="Search tasks" />
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <select className="input" value={get('status')} onChange={(e) => update({ status: e.target.value, overdue: '' })} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select className="input" value={get('priority')} onChange={(e) => update({ priority: e.target.value })} aria-label="Filter by priority">
            <option value="">All priorities</option>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select className="input" value={get('category')} onChange={(e) => update({ category: e.target.value })} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="flex gap-2">
            <select className="input" value={get('sort', 'createdAt')} onChange={(e) => update({ sort: e.target.value }, false)} aria-label="Sort by">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button className="btn-secondary !px-3" onClick={() => update({ order: get('order', 'desc') === 'desc' ? 'asc' : 'desc' }, false)}
              aria-label={get('order', 'desc') === 'desc' ? 'Sorted descending' : 'Sorted ascending'} title={get('order', 'desc') === 'desc' ? 'Descending' : 'Ascending'}>
              {get('order', 'desc') === 'desc' ? <ArrowDownWideNarrow className="h-4 w-4" /> : <ArrowUpNarrowWide className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {(hasFilters) && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {get('overdue') && <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">Overdue only
              <button onClick={() => update({ overdue: '' })} aria-label="Remove overdue filter"><X className="h-3.5 w-3.5" /></button></span>}
            <button onClick={clear} className="text-xs font-semibold text-brand-700 hover:underline">Clear all filters</button>
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        {loading && !data ? <Spinner /> : data?.tasks.length ? (
          <>
            <ul className={`divide-y divide-slate-100 transition-opacity ${loading ? 'opacity-50' : ''}`}>
              {data.tasks.map((t) => <TaskItem key={t._id} task={t} onToggle={toggle} onDelete={setToDelete} />)}
            </ul>
            <Pagination {...data.pagination} onChange={(p) => update({ page: String(p) }, false)} />
          </>
        ) : hasFilters ? (
          <EmptyState icon={SearchX} title="No tasks match your filters" message="Try a different search or clear the filters."
            action={<button onClick={clear} className="btn-secondary">Clear filters</button>} />
        ) : (
          <EmptyState icon={ClipboardList} title="No tasks yet" message="Create your first task to get started."
            action={<Link to="/tasks/new" className="btn-primary">Create a task</Link>} />
        )}
      </div>

      <ConfirmModal
        open={!!toDelete} danger loading={deleting} title="Delete this task?" confirmLabel="Delete task"
        message={toDelete ? `“${toDelete.title}” will be permanently removed.` : ''}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
