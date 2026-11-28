import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { userApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PasswordInput from '../components/PasswordInput';
import ConfirmModal from '../components/ConfirmModal';
import { formatDate, getErrorMessage, getFieldErrors, initials } from '../utils/format';

function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, email: user.email });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const dirty = form.name !== user.name || form.email !== user.email;

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = 'Enter a valid email address';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      setUser(await userApi.updateProfile({ name: form.name.trim(), email: form.email }));
      toast.success('Profile updated');
    } catch (err) { setErrors(getFieldErrors(err)); toast.error(getErrorMessage(err)); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-5 sm:p-7">
      <h2 className="text-lg font-bold">Profile</h2>
      <div>
        <label htmlFor="p-name" className="label">Full name</label>
        <input id="p-name" className={`input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="p-email" className="label">Email</label>
        <input id="p-email" type="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>
      <button className="btn-primary" disabled={loading || !dirty}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Save changes</button>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const empty = { currentPassword: '', newPassword: '', confirm: '' };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (f) => (e) => { setForm({ ...form, [f]: e.target.value }); setErrors({ ...errors, [f]: undefined }); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.currentPassword) er.currentPassword = 'Enter your current password';
    if (form.newPassword.length < 8) er.newPassword = 'Password must be at least 8 characters';
    else if (!/[A-Za-z]/.test(form.newPassword) || !/\d/.test(form.newPassword)) er.newPassword = 'Use at least one letter and one number';
    if (form.confirm !== form.newPassword) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await userApi.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      toast.success('Password changed');
      setForm(empty);
    } catch (err) {
      const fe = getFieldErrors(err);
      if (!Object.keys(fe).length && /current password/i.test(getErrorMessage(err))) fe.currentPassword = getErrorMessage(err);
      setErrors(fe); toast.error(getErrorMessage(err));
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-5 sm:p-7">
      <h2 className="text-lg font-bold">Change password</h2>
      {[['currentPassword', 'Current password', 'current-password'], ['newPassword', 'New password', 'new-password'], ['confirm', 'Confirm new password', 'new-password']].map(([f, label, ac]) => (
        <div key={f}>
          <label htmlFor={`pw-${f}`} className="label">{label}</label>
          <PasswordInput id={`pw-${f}`} autoComplete={ac} error={errors[f]} value={form[f]} onChange={set(f)} />
          {errors[f] && <p className="field-error">{errors[f]}</p>}
        </div>
      ))}
      <button className="btn-primary" disabled={loading}>{loading && <Loader2 className="h-4 w-4 animate-spin" />} Update password</button>
    </form>
  );
}

function DangerZone() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const close = () => { setOpen(false); setPassword(''); setError(''); };

  const remove = async () => {
    if (!password) return setError('Enter your password to confirm');
    setLoading(true);
    try {
      await userApi.deleteAccount(password);
      logout();
      navigate('/register', { replace: true });
    } catch (err) { setError(getErrorMessage(err)); setLoading(false); }
  };

  return (
    <section className="card border-rose-200 p-5 sm:p-7">
      <h2 className="text-lg font-bold">Delete account</h2>
      <p className="mt-1 text-sm text-slate-500">Permanently remove your account and every task in it. This can't be undone.</p>
      <button className="btn-danger mt-5" onClick={() => setOpen(true)}>Delete my account</button>
      <ConfirmModal open={open} danger loading={loading} title="Delete your account?" confirmLabel="Delete account"
        message="All of your tasks will be deleted too. Enter your password to confirm." onConfirm={remove} onCancel={close}>
        <PasswordInput id="del-pw" autoComplete="current-password" error={error} value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} placeholder="Your password" />
        {error && <p className="field-error">{error}</p>}
      </ConfirmModal>
    </section>
  );
}

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">{initials(user.name)}</span>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Profile & settings</h1>
          <p className="text-sm text-slate-500">Member since {formatDate(user.createdAt)}</p>
        </div>
      </div>
      <ProfileForm />
      <PasswordForm />
      <DangerZone />
    </div>
  );
}
