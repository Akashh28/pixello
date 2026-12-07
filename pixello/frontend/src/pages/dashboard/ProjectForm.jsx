import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const initialForm = {
  title: '',
  description: '',
  budget: '',
  status: 'planning',
  start_date: '',
  due_date: '',
};

export default function ProjectForm() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useToast();
  const isEditing = Boolean(id) && location.pathname.endsWith('/edit');
  const isReadOnly = Boolean(id) && !isEditing;
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api.get(`/projects/${id}`)
      .then((response) => {
        if (active) setForm({ ...initialForm, ...response.data.data.project, budget: response.data.data.project.budget ?? '' });
      })
      .catch((error) => {
        notify(error.response?.data?.message || 'Could not load project.', 'error');
        navigate('/dashboard/projects', { replace: true });
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || isReadOnly) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        budget: form.budget === '' ? null : Number(form.budget),
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      };
      if (isEditing) {
        await api.patch(`/projects/${id}`, payload);
        notify('Project updated.', 'success');
      } else {
        await api.post('/projects', payload);
        notify('Project created.', 'success');
      }
      navigate('/dashboard/projects');
    } catch (error) {
      notify(error.response?.data?.message || 'Could not save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="pt-32 min-h-screen text-center text-muted"><Loader2 className="animate-spin mx-auto mb-3" />Loading project...</div>;
  }

  const title = isReadOnly ? 'Project details' : isEditing ? 'Edit project' : 'Create project';

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <div className="max-w-3xl mx-auto">
          <Link to="/dashboard/projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink mb-6">
            <ArrowLeft size={16} /> Back to projects
          </Link>
          <SectionHeader title={title} />
          <form onSubmit={handleSubmit} className="glass rounded-2xl border border-line p-6 space-y-5">
            <label className="block text-sm font-medium">
              Project title
              <input name="title" required maxLength={150} disabled={isReadOnly} value={form.title} onChange={updateField} className="input mt-2 w-full" placeholder="e.g. Product launch photography" />
            </label>
            <label className="block text-sm font-medium">
              Description
              <textarea name="description" rows={5} maxLength={3000} disabled={isReadOnly} value={form.description || ''} onChange={updateField} className="input mt-2 w-full resize-y" placeholder="Describe the creative work, deliverables and requirements..." />
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-sm font-medium">
                Budget (INR)
                <input name="budget" type="number" min="0" step="0.01" disabled={isReadOnly} value={form.budget} onChange={updateField} className="input mt-2 w-full" placeholder="Optional" />
              </label>
              <label className="block text-sm font-medium">
                Status
                <select name="status" disabled={isReadOnly} value={form.status} onChange={updateField} className="input mt-2 w-full">
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
              <label className="block text-sm font-medium">
                Start date
                <input name="start_date" type="date" disabled={isReadOnly} value={form.start_date || ''} onChange={updateField} className="input mt-2 w-full" />
              </label>
              <label className="block text-sm font-medium">
                Due date
                <input name="due_date" type="date" min={form.start_date || undefined} disabled={isReadOnly} value={form.due_date || ''} onChange={updateField} className="input mt-2 w-full" />
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Link to="/dashboard/projects" className="btn-ghost">Back</Link>
              {isReadOnly ? (
                <Link to={`/dashboard/projects/${id}/edit`} className="btn-primary">Edit project</Link>
              ) : (
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Create project'}
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
