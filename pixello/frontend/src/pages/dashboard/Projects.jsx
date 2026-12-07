import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Plus, Calendar, DollarSign, Users, Edit, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const projectStatusColors = {
  planning: 'bg-blue-500/10 text-blue-300 border border-blue-500/20',
  active: 'bg-green-500/10 text-green-300 border border-green-500/20',
  completed: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
  cancelled: 'bg-red-500/10 text-red-300 border border-red-500/20',
};

export default function Projects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'business') {
      navigate('/dashboard');
      return;
    }
    fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data.data.projects || []);
    } catch (error) {
      notify('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await api.delete(`/projects/${projectId}`);
        setProjects(projects.filter(p => p.id !== projectId));
        notify('Project deleted successfully', 'success');
      } catch (error) {
        notify('Failed to delete project', 'error');
      }
    }
  };

  if (!user || user.role !== 'business') {
    return null;
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div className="flex justify-between items-center mb-8">
            <SectionHeader title="Projects" />
            <Link
              to="/dashboard/projects/new"
              className="btn-primary px-4 py-2"
            >
              <Plus size={20} className="mr-2" />
              New Project
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <motion.div
                  key={n}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: n * 0.1 }}
                  className="glass rounded-2xl border border-line p-4 animate-pulse"
                >
                  <div className="h-6 bg-line rounded mb-3" />
                  <div className="h-4 bg-line rounded mb-2" />
                  <div className="h-4 bg-line rounded w-1/2" />
                </motion.div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <FileText size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">No projects yet</h3>
              <p className="text-muted mb-4">
                Create your first project to start hiring creatives
              </p>
              <Link
                to="/dashboard/projects/new"
                className="btn-primary"
              >
                <Plus size={20} className="mr-2" />
                Create Project
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass rounded-2xl border border-line p-6 shadow-soft"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{project.title}</h3>
                      <p className="text-muted line-clamp-2 mt-1">
                        {project.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/dashboard/projects/${project.id}/edit`}
                        className="btn-ghost p-2 text-accent"
                        aria-label="Edit project"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="btn-ghost p-2 text-red-500"
                        aria-label="Delete project"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted mb-4">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} /> {new Date(project.created_at).toLocaleDateString()}
                    </span>
                    {project.budget && (
                      <span className="flex items-center gap-1">
                        <DollarSign size={14} /> {formatCurrency(project.budget)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 text-xs rounded-full ${projectStatusColors[project.status] || projectStatusColors.planning}`}>
                      {project.status || 'planning'}
                    </span>
                    <Link
                      to={`/dashboard/projects/${project.id}`}
                      className="btn-secondary px-3 py-1 text-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}