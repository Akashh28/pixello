
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  TrendingUp,
  Users,
  Briefcase,
  Star,
  DollarSign,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export default function AdminReports() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [period, setPeriod] = useState('7d');

  const periodLabels = {
    '7d': 'Last 7 Days',
    '30d': 'Last 30 Days',
    '90d': 'Last 90 Days',
    '1y': 'Last Year',
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    fetchReports();
  }, [user, period]);

  const fetchReports = async () => {
    setLoading(true);

    try {
      const response = await api.get('/admin/reports', {
        params: { period },
      });

      const data = response.data?.data || response.data || {};
      setReportData(data);
    } catch (error) {
      console.error('Reports fetch error:', error);
      notify('Failed to load reports', 'error');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);

    try {
      const response = await api.get('/admin/reports/export', {
        params: { period },
        responseType: 'blob',
      });

      const blob = new Blob([response.data], {
        type: 'application/json',
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');

      a.href = url;
      a.download = `pixello-report-${period}.json`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      window.URL.revokeObjectURL(url);

      notify('JSON report exported successfully', 'success');
    } catch (error) {
      console.error('Report export error:', error);
      notify('Failed to export report', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  const stats = [
    {
      label: 'Total Revenue',
      value: reportData?.revenue || 0,
      icon: DollarSign,
      format: (v) => formatCurrency(v),
    },
    {
      label: 'Total Users',
      value: reportData?.users?.total || 0,
      icon: Users,
      format: (v) => Number(v).toLocaleString('en-IN'),
    },
    {
      label: 'Active Professionals',
      value: reportData?.users?.professionals || 0,
      icon: Briefcase,
      format: (v) => Number(v).toLocaleString('en-IN'),
    },
    {
      label: 'Average Rating',
      value: reportData?.ratings?.average || 0,
      icon: Star,
      format: (v) => Number(v).toFixed(1),
    },
  ];

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <SectionHeader title="Analytics & Reports" />

            <button
              onClick={handleExport}
              disabled={exporting || loading}
              className="btn-primary px-4 py-2 flex items-center disabled:opacity-50"
            >
              <Download size={20} className="mr-2" />
              {exporting ? 'Exporting...' : 'Export JSON'}
            </button>
          </div>

          {/* Report Period */}
          <div className="glass rounded-2xl border border-line p-4 mb-6">
            <div className="flex items-center gap-4">
              <div>
                <label className="text-sm text-muted mb-1 block">
                  Report Period
                </label>

                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="input"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="1y">Last Year</option>
                </select>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass rounded-2xl border border-line p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                    <stat.icon size={20} />
                  </div>

                  <div>
                    <p className="text-sm text-muted">
                      {stat.label}
                    </p>

                    <div className="text-xl font-bold">
                      {loading ? (
                        <div className="h-6 bg-line rounded animate-pulse w-20" />
                      ) : (
                        stat.format(stat.value)
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="glass rounded-2xl border border-line p-6">
              <div className="grid grid-cols-1 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: n * 0.1 }}
                    className="animate-pulse"
                  >
                    <div className="glass rounded-xl border border-line p-4">
                      <div className="h-5 bg-line rounded mb-2" />
                      <div className="h-4 bg-line rounded w-1/2" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

              {/* Service Performance */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl border border-line p-6"
              >
                <h2 className="text-xl font-semibold mb-4">
                  Service Performance ({periodLabels[period]})
                </h2>

                <div className="space-y-3">
                  {reportData?.services?.length > 0 ? (
                    reportData.services.map((service, index) => (
                      <motion.div
                        key={service.id ?? index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-3 glass rounded-lg border border-line"
                      >
                        <div>
                          <h3 className="font-medium">
                            {service.name}
                          </h3>

                          <p className="text-sm text-muted">
                            {service.bookings || 0} bookings
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold">
                            {formatCurrency(service.revenue)}
                          </p>

                          <p className="text-sm text-muted">
                            avg. {Number(service.rating || 0).toFixed(1)}★
                          </p>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <p className="text-muted text-center py-6">
                      No service data available.
                    </p>
                  )}
                </div>
              </motion.div>

              {/* Growth Metrics */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl border border-line p-6"
              >
                <h2 className="text-xl font-semibold mb-4">
                  Growth Metrics ({periodLabels[period]})
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 glass rounded-xl border border-line">
                    <TrendingUp
                      size={28}
                      className="mx-auto mb-2 text-emerald-500"
                    />

                    <p className="text-2xl font-bold mb-1">
                      {reportData?.growth?.users || 0}%
                    </p>

                    <p className="text-sm text-muted">
                      User Growth
                    </p>
                  </div>

                  <div className="text-center p-4 glass rounded-xl border border-line">
                    <TrendingUp
                      size={28}
                      className="mx-auto mb-2 text-accent"
                    />

                    <p className="text-2xl font-bold mb-1">
                      {Number(reportData?.growth?.revenue || 0).toFixed(1)}%
                    </p>

                    <p className="text-sm text-muted">
                      Revenue Growth
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Booking Trends */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-2 glass rounded-2xl border border-line p-6"
              >
                <h2 className="text-xl font-semibold mb-4">
                  Booking Trends
                </h2>

                <div className="glass rounded-xl border border-line p-4">
                  <p className="text-muted text-center py-8">
                    Chart visualization would appear here
                  </p>
                </div>
              </motion.div>

              {/* Top Professionals */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="lg:col-span-2 glass rounded-2xl border border-line p-6"
              >
                <h2 className="text-xl font-semibold mb-4">
                  Top Performing Professionals
                </h2>

                <div className="glass rounded-xl border border-line p-4">
                  <p className="text-muted text-center py-8">
                    Data visualization would appear here
                  </p>
                </div>
              </motion.div>

            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}
