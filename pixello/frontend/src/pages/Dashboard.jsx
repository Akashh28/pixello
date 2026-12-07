import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera, Video, Users, DollarSign, TrendingUp, Clock,
  MessageSquare, Star, Calendar, CheckCircle, AlertCircle,
  Plus, Settings, BarChart2, FileText, Shield
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CardSkeleton } from '../components/ui/Skeleton';
import SectionHeader from '../components/home/SectionHeader';

const statCards = {
  customer: [
    { label: 'Active Bookings', icon: Calendar, color: 'bg-blue-500', countKey: 'activeBookings' },
    { label: 'Completed', icon: CheckCircle, color: 'bg-emerald-500', countKey: 'completedBookings' },
    { label: 'Messages', icon: MessageSquare, color: 'bg-purple-500', countKey: 'unreadMessages' },
    { label: 'Favorites', icon: Star, color: 'bg-amber-500', countKey: 'favoritesCount' },
  ],
  professional: [
    { label: 'Total Bookings', icon: Calendar, color: 'bg-blue-500', countKey: 'totalBookings' },
    { label: 'Pending', icon: Clock, color: 'bg-yellow-500', countKey: 'pendingBookings' },
    { label: 'Earnings', icon: DollarSign, color: 'bg-emerald-500', countKey: 'totalEarnings', isCurrency: true },
    { label: 'Rating', icon: Star, color: 'bg-amber-500', countKey: 'rating', isRating: true },
  ],
  business: [
    { label: 'Team Members', icon: Users, color: 'bg-blue-500', countKey: 'teamMembers' },
    { label: 'Active Projects', icon: Calendar, color: 'bg-purple-500', countKey: 'activeProjects' },
    { label: 'Project Budget', icon: DollarSign, color: 'bg-emerald-500', countKey: 'totalSpend', isCurrency: true },
    { label: 'Completed', icon: CheckCircle, color: 'bg-amber-500', countKey: 'completedProjects' },
  ],
  admin: [
    { label: 'Total Users', icon: Users, color: 'bg-blue-500', countKey: 'totalUsers' },
    { label: 'Professionals', icon: Camera, color: 'bg-purple-500', countKey: 'totalProfessionals' },
    { label: 'Revenue', icon: DollarSign, color: 'bg-emerald-500', countKey: 'totalRevenue', isCurrency: true },
    { label: 'Pending Verifications', icon: Shield, color: 'bg-red-500', countKey: 'pendingVerifications' },
  ],
};

const quickActions = {
  customer: [
    { label: 'Book a Professional', href: '/explore', icon: Plus, variant: 'primary' },
    { label: 'View Bookings', href: '/bookings', icon: Calendar, variant: 'secondary' },
    { label: 'Messages', href: '/messages', icon: MessageSquare, variant: 'secondary' },
    { label: 'Favorites', href: '/favorites', icon: Star, variant: 'secondary' },
  ],
  professional: [
    { label: 'Manage Services', href: '/dashboard/services', icon: Plus, variant: 'primary' },
    { label: 'Manage Availability', href: '/dashboard/availability', icon: Calendar, variant: 'secondary' },
    { label: 'View Bookings', href: '/bookings', icon: Calendar, variant: 'secondary' },
    { label: 'Messages', href: '/messages', icon: MessageSquare, variant: 'secondary' },
    { label: 'Profile Settings', href: '/dashboard/profile', icon: Settings, variant: 'secondary' },
  ],
  business: [
    { label: 'Create Project', href: '/dashboard/projects/new', icon: Plus, variant: 'primary' },
    { label: 'Manage Team', href: '/dashboard/team', icon: Users, variant: 'secondary' },
    { label: 'View Projects', href: '/dashboard/projects', icon: FileText, variant: 'secondary' },
    { label: 'Billing', href: '/dashboard/billing', icon: DollarSign, variant: 'secondary' },
  ],
  admin: [
    { label: 'User Management', href: '/admin/users', icon: Users, variant: 'primary' },
    { label: 'Verify Professionals', href: '/admin/verifications', icon: Shield, variant: 'secondary' },
    { label: 'View Reports', href: '/admin/reports', icon: FileText, variant: 'secondary' },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart2, variant: 'secondary' },
  ],
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatNumber = (num) => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
};

export default function Dashboard() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [stats, setStats] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const role = user?.role || 'customer';
  const cards = statCards[role] || statCards.customer;
  const actions = quickActions[role] || quickActions.customer;

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    const safeGet = async (url) => {
      try {
        const response = await api.get(url);
        return response.data?.data ?? null;
      } catch {
        return null;
      }
    };

    try {
      const [profileData, notifications] = await Promise.all([
        safeGet('/users/profile'),
        safeGet('/notifications?limit=10'),
      ]);
      const resolvedProfile = profileData?.profile || profileData;
      setProfile(resolvedProfile || null);
      setRecentActivity((Array.isArray(notifications) ? notifications : []).map((item) => ({
        id: item.id,
        type: String(item.type || '').includes('payment') ? 'payment' :
          String(item.type || '').includes('booking') ? 'booking' : 'message',
        title: item.title || 'Notification',
        description: item.body || '',
        created_at: item.created_at,
      })));

      if (role === 'customer') {
        const [bookingData, conversationData, favoriteData] = await Promise.all([
          safeGet('/bookings/my'),
          safeGet('/conversations'),
          safeGet('/favorites?limit=100'),
        ]);
        const bookings = bookingData?.bookings || [];
        const conversations = conversationData?.conversations || [];
        const favorites = favoriteData?.favorites || [];
        setStats({
          activeBookings: bookings.filter((booking) => ['pending', 'accepted', 'confirmed', 'in_progress'].includes(booking.status)).length,
          completedBookings: bookings.filter((booking) => booking.status === 'completed').length,
          unreadMessages: conversations.reduce((sum, conversation) => sum + Number(conversation.unread_count || 0), 0),
          favoritesCount: favorites.length,
        });
      } else if (role === 'professional') {
        const [bookingData, paymentData] = await Promise.all([
          safeGet('/bookings/my'),
          safeGet('/payments/my'),
        ]);
        const bookings = bookingData?.bookings || [];
        const payments = paymentData?.payments || [];
        setStats({
          totalBookings: bookings.length,
          pendingBookings: bookings.filter((booking) => booking.status === 'pending').length,
          totalEarnings: payments.filter((payment) => payment.status === 'success').reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
          rating: Number(resolvedProfile?.rating_avg || 0),
        });
      } else if (role === 'business') {
        const [projectData, teamData] = await Promise.all([
          safeGet('/projects'),
          safeGet('/team'),
        ]);
        const projects = projectData?.projects || [];
        setStats({
          teamMembers: teamData?.members?.length || 1,
          activeProjects: projects.filter((project) => project.status === 'active').length,
          totalSpend: projects.reduce((sum, project) => sum + Number(project.budget || 0), 0),
          completedProjects: projects.filter((project) => project.status === 'completed').length,
        });
      } else if (role === 'admin') {
        const analyticsData = await safeGet('/admin/analytics');
        const overview = analyticsData?.overview || {};
        setStats({
          totalUsers: Number(overview.users?.total || 0),
          totalProfessionals: Number(overview.users?.professionals || 0),
          totalRevenue: Number(overview.total_revenue || 0),
          pendingVerifications: Number(analyticsData?.platform_stats?.pending_verifications || 0),
        });
      }
    } catch (error) {
      notify('Some dashboard information could not be loaded.', 'error');
      setStats(getFallbackStats());
    } finally {
      setLoading(false);
    }
  };

  // Compute profile completion based on role-specific fields
  const getProfileCompletion = (profile) => {
    if (!profile) return { percentage: 0, missing_fields: [] };

    let fields = 0;
    let completed = 0;
    const missing = [];

    // Common user fields
    if (user?.full_name) { completed++; } else { missing.push('full_name'); }
    fields++;

    if (user?.email) { completed++; } else { missing.push('email'); }
    fields++;

    if (user?.phone) { completed++; } else { missing.push('phone'); }
    fields++;

    if (user?.avatar_url) { completed++; } else { missing.push('avatar'); }
    fields++;

    // Role-specific fields
    if (role === 'professional') {
      if (profile?.category_name) { completed++; } else { missing.push('category'); }
      fields++;

      if (profile?.headline) { completed++; } else { missing.push('headline'); }
      fields++;

      if (profile?.bio) { completed++; } else { missing.push('bio'); }
      fields++;

      if (profile?.city) { completed++; } else { missing.push('city'); }
      fields++;

      if (profile?.starting_price && profile?.starting_price > 0) { completed++; } else { missing.push('starting_price'); }
      fields++;
    }

    if (role === 'business') {
      if (profile?.business_name) { completed++; } else { missing.push('business_name'); }
      fields++;

      if (profile?.industry) { completed++; } else { missing.push('industry'); }
      fields++;

      if (profile?.city) { completed++; } else { missing.push('city'); }
      fields++;
    }

    if (role === 'customer') {
      if (profile?.city) { completed++; } else { missing.push('city'); }
      fields++;
    }

    const percentage = Math.round((completed / fields) * 100);
    return { percentage, missing_fields: missing };
  };

  // Fallback stats for role-based dashboard
  const getFallbackStats = () => {
    if (user?.role === 'admin') {
      return {
        totalUsers: 0,
        totalProfessionals: 0,
        totalRevenue: 0,
        pendingVerifications: 0
      };
    }
    if (user?.role === 'customer') {
      return {
        activeBookings: 0,
        completedBookings: 0,
        unreadMessages: 0,
        favoritesCount: 0
      };
    }
    if (user?.role === 'professional') {
      return {
        totalBookings: 0,
        pendingBookings: 0,
        totalEarnings: 0,
        rating: 0
      };
    }
    if (user?.role === 'business') {
      return {
        teamMembers: 0,
        activeProjects: 0,
        totalSpend: 0,
        completedProjects: 0
      };
    }
    return {};
  };

  const getStatValue = (card) => {
    const value = stats[card.countKey];
    if (value === undefined || value === null) return '—';
    if (card.isCurrency) return formatCurrency(value);
    if (card.isRating) return value.toFixed(1);
    return formatNumber(value);
  };

  if (!user) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x grid min-h-[60vh] place-items-center text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
              <BarChart2 size={32} />
            </div>
            <h1 className="text-3xl font-bold mb-2">Please sign in</h1>
            <p className="text-muted mb-6">Access your dashboard after logging in</p>
            <Link to="/login" className="btn-primary">Sign in</Link>
          </motion.div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold">Welcome back, {user.full_name?.split(' ')[0] || 'there'}</h1>
                <p className="text-muted mt-1">
                  {role === 'customer' && 'Manage your bookings and discover creative professionals'}
                  {role === 'professional' && 'Track your bookings, earnings, and grow your business'}
                  {role === 'business' && 'Manage your team, projects, and creative workflow'}
                  {role === 'admin' && 'Platform administration and analytics'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  role === 'admin' ? 'bg-red-100 text-red-800' :
                  role === 'business' ? 'bg-purple-100 text-purple-800' :
                  role === 'professional' ? 'bg-blue-100 text-blue-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8"
          >
            {cards.map((card, index) => (
              <motion.article
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                whileHover={{ y: -2 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted mb-2">{card.label}</p>
                    <p className="text-3xl font-bold text-ink">{getStatValue(card)}</p>
                  </div>
                  <div className={`grid h-12 w-12 place-items-center rounded-xl ${card.color}/10 text-[${card.color.replace('bg-', '')}]`}>
                    <card.icon size={24} />
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <SectionHeader title="Quick Actions" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
              {actions.map((action, index) => (
                <motion.button
                  key={action.label}
                  onClick={() => window.location.href = action.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`glass rounded-2xl border border-line p-6 shadow-soft text-left transition ${
                    action.variant === 'primary'
                      ? 'bg-accent/5 border-accent/20'
                      : 'hover:bg-card'
                  }`}
                >
                  <div className={`grid h-12 w-12 place-items-center rounded-xl mb-4 ${
                    action.variant === 'primary'
                      ? 'bg-accent text-white'
                      : 'bg-card border border-line text-ink'
                  }`}>
                    <action.icon size={24} />
                  </div>
                  <h3 className="font-semibold mb-1">{action.label}</h3>
                  <p className="text-sm text-muted">Tap to get started</p>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Recent Activity & Profile Completion */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2 glass rounded-2xl border border-line overflow-hidden shadow-soft"
            >
              <div className="p-6 border-b border-line/50 flex items-center justify-between">
                <h2 className="font-semibold">Recent Activity</h2>
                <Link to={`/${role === 'admin' ? 'admin' : 'dashboard'}/activity`} className="text-sm text-accent hover:underline">View all</Link>
              </div>
              <div className="divide-y divide-line/50">
                {loading ? (
                  Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="p-4 animate-pulse">
                      <div className="h-4 bg-line rounded w-1/3 mb-2" />
                      <div className="h-3 bg-line rounded w-1/2" />
                    </div>
                  ))
                ) : recentActivity.length === 0 ? (
                  <div className="p-8 text-center text-muted">
                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
                      <Clock size={28} />
                    </div>
                    <p>No recent activity</p>
                  </div>
                ) : (
                  recentActivity.slice(0, 10).map((activity, index) => (
                    <motion.div
                      key={activity.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="p-4 flex items-start gap-3 hover:bg-card/50"
                    >
                      <div className={`flex-shrink-0 grid h-10 w-10 place-items-center rounded-xl ${
                        activity.type === 'booking' ? 'bg-blue-100 text-blue-600' :
                        activity.type === 'payment' ? 'bg-emerald-100 text-emerald-600' :
                        activity.type === 'message' ? 'bg-purple-100 text-purple-600' :
                        'bg-accent/10 text-accent'
                      }`}>
                        {activity.type === 'booking' && <Calendar size={20} />}
                        {activity.type === 'payment' && <DollarSign size={20} />}
                        {activity.type === 'message' && <MessageSquare size={20} />}
                        {activity.type === 'review' && <Star size={20} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="text-xs text-muted">{activity.description}</p>
                      </div>
                      <span className="flex-shrink-0 text-xs text-muted whitespace-nowrap">
                        {new Date(activity.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>

            {/* Profile Completion / Sidebar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-6"
            >
              {/* Profile Card */}
              <div className="glass rounded-2xl border border-line p-6 shadow-soft">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {profile?.avatar_url || user?.avatar_url ? (
                      <img
                        src={profile?.avatar_url || user?.avatar_url}
                        alt={user.full_name}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                      </div>
                    )}
                    {profile?.is_verified && role === 'professional' && (
                      <span className="absolute bottom-0 right-0 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white text-xs">
                        <CheckCircle size={10} />
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{user.full_name}</h3>
                    <p className="text-sm text-muted truncate">{user.email}</p>
                  </div>
                </div>
              </div>

              {/* Profile Completion */}
              <div className="glass rounded-2xl border border-line p-6 shadow-soft">
                <h3 className="font-semibold mb-4">Profile Completion</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted">Complete your profile</span>
                      <span className="font-medium">{loading ? '—' : `${getProfileCompletion(profile).percentage}%`}</span>
                    </div>
                    <div className="h-2 bg-line rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: loading ? 0 : `${getProfileCompletion(profile).percentage}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="h-full bg-accent rounded-full"
                      />
                    </div>
                  </div>
                  {!loading && getProfileCompletion(profile).missing_fields.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm text-muted">Add missing info:</p>
                      {getProfileCompletion(profile).missing_fields.slice(0, 3).map((field) => (
                        <Link
                          key={field}
                          to={`/dashboard/profile`}
                          className="block text-sm text-accent hover:underline flex items-center gap-1"
                        >
                          <Plus size={12} /> {field.replace('_', ' ')}
                        </Link>
                      ))}
                    </div>
                  )}
                  {!loading && !profile && role !== 'admin' && (
                    <Link to={`/dashboard/profile`} className="btn-secondary w-full justify-center">
                      Complete Profile
                    </Link>
                  )}
                </div>
              </div>

              {/* Tips */}
              <div className="glass rounded-2xl border border-line p-6 shadow-soft">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                  Pro Tip
                </h3>
                <p className="text-sm text-muted">
                  {role === 'customer' && 'Book professionals with clear requirements for faster responses'}
                  {role === 'professional' && 'Keep your portfolio updated to attract more bookings'}
                  {role === 'business' && 'Invite team members to collaborate on projects seamlessly'}
                  {role === 'admin' && 'Monitor platform health and verify professionals regularly'}
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}