import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Save, Loader2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
    duration_hours: '',
    tags: '',
  });

  useEffect(() => {
    if (!user || user.role !== 'professional') {
      navigate('/dashboard');
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/services', form);
      notify('Service created successfully!', 'success');
      navigate('/dashboard/services');
    } catch (error) {
      notify('Failed to create service', 'error');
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
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <SectionHeader title="Create New Service" />

          <form onSubmit={handleSubmit} className="glass rounded-2xl border border-line p-6">
            <div className="space-y-6">
              {/* Title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label className="block text-sm font-medium mb-2">Service Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Logo Design, Web Development"
                  className="input"
                  required
                />
              </motion.div>

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Describe your service in detail..."
                  rows={4}
                  className="input resize-y"
                  required
                />
              </motion.div>

              {/* Pricing - at least one required */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div>
                  <label className="block text-sm font-medium mb-2">Hourly Price (₹)</label>
                  <input
                    type="number"
                    name="hourly_price"
                    value={form.hourly_price}
                    onChange={handleInputChange}
                    placeholder="e.g., 2500"
                    min="0"
                    step="50"
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Daily Price (₹)</label>
                  <input
                    type="number"
                    name="day_price"
                    value={form.day_price}
                    onChange={handleInputChange}
                    placeholder="e.g., 15000"
                    min="0"
                    step="50"
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Project Price (₹)</label>
                  <input
                    type="number"
                    name="project_price"
                    value={form.project_price}
                    onChange={handleInputChange}
                    placeholder="e.g., 50000"
                    min="0"
                    step="50"
                    className="input"
                  />
                </div>
              </motion.div>

              {/* Duration */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <label className="block text-sm font-medium mb-2">Duration (hours) - required for hourly pricing</label>
                <input
                  type="number"
                  name="duration_hours"
                  value={form.duration_hours}
                  onChange={handleInputChange}
                  placeholder="e.g., 24"
                  min="0.5"
                  step="0.5"
                  className="input"
                />
              </motion.div>

              {/* Tags */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  value={form.tags}
                  onChange={handleInputChange}
                  placeholder="logo, branding, identity"
                  className="input"
                />
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex gap-3 pt-4"
              >
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn-ghost"
                >
                  <X size={20} className="mr-2" />
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={20} className="mr-2" />
                      Create Service
                    </>
                  )}
                </button>
              </motion.div>
            </div>
          </form>
        </motion.div>
      </section>
    </div>
  );
}