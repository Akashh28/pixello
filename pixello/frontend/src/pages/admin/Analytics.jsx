import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, BarChart3, Users, Briefcase, Star, DollarSign, Clock, Activity } from 'lucide-react';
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

export default function AdminAnalytics() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [analytics, setAnalytics] = useState({
    overview: {},
    userGrowth: [],
    revenue: [],
    popularCategories: []
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchAnalytics();
  }, [user, timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/analytics', {
        params: { range: timeRange }
      });
      const data = response.data?.data || response.data || {};
      setAnalytics({
        overview: {
          total_revenue: data.total_revenue || data.overview?.total_revenue || 0,
          users: data.users || data.overview?.users || { total: 0, professionals: 0, business: 0, customers: 0, growth: 0 },
          bookings: data.bookings || data.overview?.bookings || { total: 0, growth: 0 },
          ratings: data.ratings || data.overview?.ratings || { average: 0, count: 0 },
          revenue_growth: data.revenue_growth || data.overview?.revenue_growth || 0,
          users_growth: data.users_growth || data.overview?.users_growth || 0,
        },
        userGrowth: data.userGrowth || [],
        revenue: data.revenue || [],
        growth: data.growth || { users: 0, revenue: 0 },
        platform_stats: data.platform_stats || {},
        popularCategories: data.popularCategories || [],
      });
    } catch (error) {
      notify('Failed to load analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  const timeRanges = [
    { value: '7d', label: '7 days' },
    { value: '30d', label: '30 days' },
    { value: '90d', label: '90 days' },
    { value: '1y', label: '1 year' },
  ];

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <SectionHeader title="Analytics Dashboard" />

          <div className="glass rounded-2xl border border-line p-4 mb-6">
            <div className="flex gap-4">
              <div>
                <p className="text-sm text-muted">Time Range</p>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  className="input"
                >
                  {timeRanges.map(r => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={fetchAnalytics}
                className="btn-primary px-4 py-2"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
            {[
              {
                label: 'Total Revenue',
                value: analytics.overview?.total_revenue || 0,
                icon: DollarSign,
                format: (v) => formatCurrency(v),
                change: analytics.overview?.revenue_growth || 0
              },
              {
                label: 'Total Users',
                value: analytics.overview?.users?.total || 0,
                icon: Users,
                format: (v) => v.toLocaleString(),
                change: analytics.overview?.users?.growth || 0
              },
              {
                label: 'Professionals',
                value: analytics.overview?.users?.professionals || 0,
                icon: Briefcase,
                format: (v) => v.toLocaleString(),
                change: 0
              },
              {
                label: 'Bookings',
                value: analytics.overview?.bookings?.total || 0,
                icon: Clock,
                format: (v) => v.toLocaleString(),
                change: analytics.overview?.bookings?.growth || 0
              },
            ].map((stat, index) => (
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
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="text-xl font-bold">
                      {loading ? (
                        <div className="h-6 bg-line rounded animate-pulse" />
                      ) : (
                        stat.format(stat.value)
                      )}
                    </p>
                    <div className="text-xs text-emerald-500 flex items-center gap-1">
                      <TrendingUp size={12} />
                      {stat.change > 0 ? `+${stat.change}%` : stat.change}%
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
            {/* User Growth Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl border border-line p-6"
            >
              <h2 className="text-xl font-semibold mb-4">User Growth</h2>
              {loading ? (
                <div className="h-48 flex items-center justify-center">
                  <div className="animate-pulse w-full max-w-xs space-y-2">
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-end gap-2">
                  {analytics.userGrowth?.map((data, index) => (
                    <motion.div
                      key={index}
                      initial={{ height: 0 }}
                      animate={{ height: data.value * 4 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex-1"
                    >
                      <div
                        className="rounded-t bg-accent transition-all hover:bg-accent/80"
                        style={{ height: `${data.value * 4}px` }}
                      />
                      <p className="text-xs text-center mt-1 text-muted">{data.label}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Revenue Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass rounded-2xl border border-line p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Revenue</h2>
              {loading ? (
                <div className="h-48 flex items-center justify-center">
                  <div className="animate-pulse w-full max-w-xs space-y-2">
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                    <div className="h-4 bg-line rounded" />
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-end gap-2">
                  {analytics.revenue?.map((data, index) => (
                    <motion.div
                      key={index}
                      initial={{ height: 0 }}
                      animate={{ height: data.value * 4 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex-1"
                    >
                      <div
                        className="rounded-t bg-emerald-500 transition-all hover:bg-emerald-600"
                        style={{ height: `${data.value * 4}px` }}
                      />
                      <p className="text-xs text-center mt-1 text-muted">{data.label}</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Category Performance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl border border-line p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Popular Categories</h2>
            {loading ? (
              <div className="glass rounded-xl border border-line p-4">
                {[1, 2, 3, 4].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: n * 0.1 }}
                    className="animate-pulse mb-3"
                  >
                    <div className="h-4 bg-line rounded w-3/4 mb-2" />
                    <div className="h-3 bg-line rounded w-full mb-3" />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {analytics.popularCategories?.map((cat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass rounded-xl border border-line p-4"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-medium">{cat.name}</h3>
                      <span className="text-sm text-muted">{cat.bookings} bookings</span>
                    </div>
                    <div className="h-2 bg-line rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.percentage}%` }}
                        transition={{ delay: index * 0.05 + 0.5 }}
                        className="h-full bg-accent rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}