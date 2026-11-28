import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { taskApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import TaskForm from '../components/TaskForm';
import Spinner from '../components/Spinner';
import { getErrorMessage, getFieldErrors } from '../utils/format';

export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => { taskApi.get(id).then(setTask).catch((e) => setError(getErrorMessage(e))); }, [id]);

  const submit = async (data) => {
    setLoading(true); setServerErrors({});
    try {
      await taskApi.update(id, data);
      toast.success('Task updated');
      navigate(`/tasks/${id}`);
    } catch (e) {
      setServerErrors(getFieldErrors(e));
      toast.error(getErrorMessage(e));
    } finally { setLoading(false); }
  };

  if (error) return <div className="card mx-auto max-w-2xl p-8 text-center"><p className="font-semibold text-ink">{error}</p><Link to="/tasks" className="btn-secondary mt-4">Back to tasks</Link></div>;
  if (!task) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold sm:text-3xl">Edit task</h1>
      <p className="mb-6 text-slate-500">Update the details, deadline or status.</p>
      <TaskForm initial={task} onSubmit={submit} submitLabel="Save changes" loading={loading} serverErrors={serverErrors} />
    </div>
  );
}
