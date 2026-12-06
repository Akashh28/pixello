import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Star, Calendar, Clock } from 'lucide-react';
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

// Helper to get display price and pricing type from service
const getServicePriceInfo = (service) => {
  if (service.hourly_price !== null && service.hourly_price !== undefined) {
    return { price: service.hourly_price, type: 'hourly', label: 'Per Hour' };
  }
  if (service.day_price !== null && service.day_price !== undefined) {
    return { price: service.day_price, type: 'daily', label: 'Per Day' };
  }
  if (service.project_price !== null && service.project_price !== undefined) {
    return { price: service.project_price, type: 'project', label: 'Per Project' };
  }
  return { price: 0, type: 'hourly', label: 'Per Hour' };
};

export default function Services() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'professional') {
      navigate('/dashboard');
      return;
    }
    fetchServices();
  }, [user]);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data.data.services || []);
    } catch (error) {
      notify('Failed to load services', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await api.delete(`/services/${serviceId}`);
        setServices(services.filter(s => s.id !== serviceId));
        notify('Service deleted successfully', 'success');
      } catch (error) {
        notify('Failed to delete service', 'error');
      }
    }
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
          className="max-w-6xl mx-auto"
        >
          <div className="flex justify-between items-center mb-8">
            <SectionHeader title="Your Services" />
            <Link
              to="/services/new"
              className="btn-primary px-4 py-2"
            >
              <Plus size={20} className="mr-2" />
              Add Service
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
          ) : services.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <Plus size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">No services yet</h3>
              <p className="text-muted mb-4">
                Create your first service to get bookings
              </p>
              <Link
                to="/services/new"
                className="btn-primary"
              >
                <Plus size={20} className="mr-2" />
                Add Service
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {services.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass rounded-2xl border border-line p-6 shadow-soft"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{service.title}</h3>
                      <p className="text-muted line-clamp-2 mt-1">
                        {service.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/services/${service.id}/edit`}
                        className="btn-ghost p-2 text-accent"
                        aria-label="Edit service"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(service.id)}
                        className="btn-ghost p-2 text-red-500"
                        aria-label="Delete service"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted mb-4">
                    {service.duration_hours && (
                      <span className="flex items-center gap-1">
                        <Clock size={14} /> {service.duration_hours} hrs
                      </span>
                    )}
                    <span className="font-medium text-accent">
                      {formatCurrency(getServicePriceInfo(service).price)}/{getServicePriceInfo(service).label.replace('Per ', '').toLowerCase()}
                    </span>
                  </div>
                  {service.tags && service.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {service.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs rounded-full bg-accent/10 text-accent"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}