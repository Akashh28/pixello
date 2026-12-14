
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Loader2, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SectionHeader from '../components/home/SectionHeader';

export default function ServicesNew() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    hourly_price: '',
    day_price: '',
    project_price: '',
  });

  useEffect(() => {
    if (user && user.role !== 'professional') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      notify('Please enter a service title.', 'error');
      return;
    }

    if (!form.description.trim()) {
      notify('Please enter a service description.', 'error');
      return;
    }

    const prices = [
      form.hourly_price,
      form.day_price,
      form.project_price,
    ];

    if (!prices.some((price) => price !== '' && Number(price) > 0)) {
      notify('Please enter at least one valid price.', 'error');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      hourly_price: form.hourly_price === '' ? null : Number(form.hourly_price),
      day_price: form.day_price === '' ? null : Number(form.day_price),
      project_price: form.project_price === '' ? null : Number(form.project_price),
    };

    try {
      setLoading(true);

      await api.post('/services', payload);

      notify('Service created successfully!', 'success');
      navigate('/dashboard/services');
    } catch (error) {
      console.error('Create service error:', error.response?.data || error);

      notify(
        error.response?.data?.message || 'Failed to create service.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/services');
  };

  if (!user || user.role !== 'professional') {
    return null;
  }

  return (
    <div className="min-h-screen pt-28">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-4xl"
        >
          <SectionHeader title="Create New Service" />

          <form
            onSubmit={handleSubmit}
            className="glass rounded-2xl border border-line p-6"
          >
            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Service Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Logo Design, Photography"
                  className="input w-full"
                  maxLength={150}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Describe your service in detail..."
                  rows={4}
                  className="input w-full resize-y"
                  required
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium">
                  Pricing (₹)
                </label>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[
                    { name: 'hourly_price', label: 'Hourly Price' },
                    { name: 'day_price', label: 'Daily Price' },
                    { name: 'project_price', label: 'Project Price' },
                  ].map((price) => (
                    <div key={price.name}>
                      <label className="mb-2 block text-sm text-muted">
                        {price.label}
                      </label>

                      <input
                        type="number"
                        name={price.name}
                        value={form[price.name]}
                        onChange={handleInputChange}
                        placeholder="Enter amount"
                        min="0.01"
                        step="0.01"
                        className="input w-full"
                      />
                    </div>
                  ))}
                </div>

                <p className="mt-2 text-xs text-muted">
                  Enter at least one pricing option.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  className="btn-ghost"
                >
                  <X size={18} className="mr-2" />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={18} className="mr-2" />
                      Create Service
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </section>
    </div>
  );
}
