import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskApi } from '../api/services';
import { useToast } from '../context/ToastContext';
import TaskForm from '../components/TaskForm';
import { getErrorMessage, getFieldErrors } from '../utils/format';

export default function CreateTask() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const submit = async (data) => {
    setLoading(true); setServerErrors({});
    try {
      const task = await taskApi.create(data);
      toast.success('Task created');
      navigate(`/tasks/${task._id}`);
    } catch (e) {
      setServerErrors(getFieldErrors(e));
      toast.error(getErrorMessage(e));
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-extrabold sm:text-3xl">Create task</h1>
      <p className="mb-6 text-slate-500">Add the details and a deadline so nothing slips.</p>
      <TaskForm onSubmit={submit} submitLabel="Create task" loading={loading} serverErrors={serverErrors} />
    </div>
  );
}
