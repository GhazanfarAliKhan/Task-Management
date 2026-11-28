export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

export const statusLabel = (value) => STATUSES.find((s) => s.value === value)?.label ?? value;

const pad = (n) => String(n).padStart(2, '0');

// ISO string -> "YYYY-MM-DD" in the user's local timezone (for <input type="date">)
export const toInputDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// "YYYY-MM-DD" -> ISO instant for the END of that local day, so a task due today is not "overdue" until tomorrow.
export const toDueISO = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 59).toISOString();
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const isOverdue = (task) => task.status !== 'completed' && new Date(task.dueDate) < new Date();

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Human-friendly due text: "Due today", "Due in 3 days", "2 days overdue"
export const dueLabel = (task) => {
  const days = Math.round((startOfDay(new Date(task.dueDate)) - startOfDay(new Date())) / 86400000);
  if (task.status === 'completed') return `Done ${task.completedAt ? formatDate(task.completedAt) : ''}`.trim();
  if (days < 0) return `${-days} day${days === -1 ? '' : 's'} overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

// Pull a readable message / per-field messages out of an Axios error.
export const getErrorMessage = (err) =>
  err.response?.data?.message || (err.request ? 'Cannot reach the server. Check your connection.' : 'Something went wrong');

export const getFieldErrors = (err) =>
  Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message]));
