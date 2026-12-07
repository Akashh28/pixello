import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, CreditCard, CheckCircle, XCircle, AlertCircle, Loader2, ChevronDown, ChevronUp, MessageSquare, Star } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: AlertCircle },
  accepted: { label: 'Accepted', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: AlertCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle },
  confirmed: { label: 'Confirmed', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: Loader2 },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800 border-gray-200', icon: XCircle },
};

const formatDate = (dateStr) => {
  if (!dateStr) return 'TBD';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  return new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function Bookings() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [expandedBooking, setExpandedBooking] = useState(null);\n  const [payingBookingId, setPayingBookingId] = useState(null);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bookings/my');
      setBookings(response.data.data.bookings || []);
    } catch (error) {
      notify('Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const status = booking.status;
    if (activeTab === 'upcoming') {
      return ['pending', 'accepted', 'confirmed', 'in_progress'].includes(status);
    }
    if (activeTab === 'past') {
      return ['completed', 'cancelled', 'rejected'].includes(status);
    }
    return true;
  });

  const toggleExpand = (bookingId) => {
    setExpandedBooking(expandedBooking === bookingId ? null : bookingId);
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: 'cancelled' });
      notify('Booking cancelled', 'success');
      fetchBookings();
    } catch (error) {
      notify(error.response?.data?.message || 'Failed to cancel booking', 'error');
    }
  };

  const handleSimulatedPayment = async (bookingId) => {
    if (user?.role !== 'customer') return;

    setPayingBookingId(bookingId);
    try {
      const response = await api.post(`/payments/${bookingId}/simulate`, {
        method: 'card',
      });
      notify(
        response.data?.message || 'Demo payment completed successfully',
        'success'
      );
      await fetchBookings();
    } catch (error) {
      notify(
        error.response?.data?.message || 'Unable to complete demo payment',
        'error'
      );
    } finally {
      setPayingBookingId(null);
    }
  };

  const handleReview = (booking) => {
    // Navigate to review page or open modal
    notify('Review feature coming soon', 'info');
  };

  if (!user) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x grid min-h-[60vh] place-items-center text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
              <Calendar size={32} />
            </div>
            <h1 className="text-3xl font-bold mb-2">Please sign in</h1>
            <p className="text-muted mb-6">You need to be logged in to view your bookings</p>
            <a href="/login" className="btn-primary">Sign in</a>
          </motion.div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold">My Bookings</h1>
              <p className="text-muted mt-1">Manage and track all your creative projects</p>
            </div>
            <a href="/explore" className="btn-primary self-start">
              <span className="flex items-center gap-2">Book a professional</span>
            </a>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 bg-card rounded-xl p-1 border border-line" role="tablist">
            {[
              { id: 'upcoming', label: 'Upcoming', count: bookings.filter(b => ['pending', 'accepted', 'confirmed', 'in_progress'].includes(b.status)).length },
              { id: 'past', label: 'Past', count: bookings.filter(b => ['completed', 'cancelled', 'rejected'].includes(b.status)).length },
              { id: 'all', label: 'All', count: bookings.length },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
                <span className="text-xs opacity-70">({tab.count})</span>
              </button>
            ))}
          </div>

          {/* Bookings List */}
          <AnimatePresence mode="popLayout">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                {Array.from({ length: 5 }, (_, i) => (
                  <motion.div
                    key={i}
                    className="glass rounded-2xl border border-line p-6 shadow-soft animate-pulse"
                  >
                    <div className="h-6 bg-line rounded w-1/4 mb-4" />
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-4 bg-line rounded" />
                      <div className="h-4 bg-line rounded" />
                      <div className="h-4 bg-line rounded" />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : filteredBookings.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                  <Calendar size={32} />
                </div>
                <h3 className="text-xl font-semibold mb-2">No {activeTab} bookings</h3>
                <p className="text-muted mb-6">
                  {activeTab === 'upcoming' ? 'You have no upcoming bookings' : 'Your booking history will appear here'}
                </p>
                <a href="/explore" className="btn-primary">Explore professionals</a>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {filteredBookings.map((booking, index) => (
                  <motion.article
                    key={booking.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass rounded-2xl border border-line overflow-hidden shadow-soft"
                  >
                    {/* Main booking card */}
                    <div className="p-5">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          {/* Professional avatar/image */}
                          <div className="flex-shrink-0 w-16 h-16 rounded-xl bg-accent/10 overflow-hidden">
                            {booking.professional?.cover_image_url ? (
                              <img
                                src={booking.professional.cover_image_url}
                                alt={booking.professional.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-accent">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                  <circle cx="9" cy="7" r="4" />
                                </svg>
                              </div>
                            )}
                          </div>

                          {/* Booking details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-semibold text-lg truncate pr-4">
                                  {booking.service?.title || booking.professional?.name || 'Booking'}
                                </h3>
                                <p className="text-sm text-muted truncate">
                                  {booking.professional?.name || 'Professional'}
                                </p>
                              </div>

                              {/* Status badge */}
                              <div className="flex-shrink-0">
                                {(() => {
                                  const config = statusConfig[booking.status] || statusConfig.pending;
                                  const Icon = config.icon;
                                  return (
                                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.color}`}>
                                      <Icon size={12} />
                                      {config.label}
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>

                            {/* Date, time, location */}
                            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {formatDate(booking.booking_date)}
                              </span>
                              {booking.start_time && (
                                <span className="flex items-center gap-1">
                                  <Clock size={14} />
                                  {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                                </span>
                              )}
                              {booking.location && (
                                <span className="flex items-center gap-1 truncate max-w-[200px]">
                                  <MapPin size={14} />
                                  {booking.location}
                                </span>
                              )}
                              <span className="flex items-center gap-1 font-semibold text-ink ml-auto">
                                <CreditCard size={14} />
                                {formatCurrency(booking.total_amount)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Expand button */}
                        <button
                          onClick={() => toggleExpand(booking.id)}
                          className="flex-shrink-0 flex items-center gap-1 text-sm text-muted hover:text-ink"
                          aria-expanded={expandedBooking === booking.id}
                        >
                          {expandedBooking === booking.id ? (
                            <>
                              <ChevronUp size={16} />Less
                            </>
                          ) : (
                            <>
                              <ChevronDown size={16} />Details
                            </>
                          )}
                        </button>
                      </div>

                      {/* Expanded details */}
                      <AnimatePresence>
                        {expandedBooking === booking.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-line/50"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                              <div className="sm:col-span-2">
                                <h4 className="font-medium mb-2">Booking Details</h4>
                                <dl className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <dt className="text-muted">Booking ID</dt>
                                    <dd className="font-mono">#{booking.id}</dd>
                                  </div>
                                  <div className="flex justify-between">
                                    <dt className="text-muted">Booking Type</dt>
                                    <dd className="capitalize">{booking.booking_type.replace('_', ' ')}</dd>
                                  </div>
                                  {booking.notes && (
                                    <div className="flex justify-between">
                                      <dt className="text-muted">Notes</dt>
                                      <dd className="text-right max-w-[300px] truncate">{booking.notes}</dd>
                                    </div>
                                  )}
                                  <div className="flex justify-between">
                                    <dt className="text-muted">Created</dt>
                                    <dd>{formatDate(booking.created_at)}</dd>
                                  </div>
                                </dl>
                              </div>

                              <div>
                                <h4 className="font-medium mb-2">Professional</h4>
                                <dl className="space-y-2 text-sm">
                                  <div>
                                    <dt className="text-muted">Name</dt>
                                    <dd className="font-medium">{booking.professional?.name || 'N/A'}</dd>
                                  </div>
                                  {booking.professional?.city && (
                                    <div>
                                      <dt className="text-muted">Location</dt>
                                      <dd>{booking.professional.city}</dd>
                                    </div>
                                  )}
                                  {booking.professional?.rating_avg && (
                                    <div>
                                      <dt className="text-muted">Rating</dt>
                                      <dd className="flex items-center gap-1">
                                        <Star size={14} className="fill-current text-accent" />
                                        {booking.professional.rating_avg.toFixed(1)}
                                        <span className="text-muted">({booking.professional.review_count} reviews)</span>
                                      </dd>
                                    </div>
                                  )}
                                </dl>
                              </div>

                              <div>
                                <h4 className="font-medium mb-2">Actions</h4>
                                <div className="space-y-2">
                                  {user.role === 'customer' && (
                                    <div className="rounded-xl border border-line bg-card p-3">
                                      <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="text-sm text-muted">Payment status</span>
                                        <span className={
                                          booking.payment_status === 'success'
                                            ? 'text-xs font-semibold rounded-full px-2.5 py-1 bg-emerald-500/10 text-emerald-600'
                                            : booking.payment_status === 'refunded'
                                              ? 'text-xs font-semibold rounded-full px-2.5 py-1 bg-slate-500/10 text-slate-500'
                                              : booking.payment_status === 'failed'
                                                ? 'text-xs font-semibold rounded-full px-2.5 py-1 bg-red-500/10 text-red-600'
                                                : 'text-xs font-semibold rounded-full px-2.5 py-1 bg-amber-500/10 text-amber-600'
                                        }>
                                          {booking.payment_status || 'Not created'}
                                        </span>
                                      </div>
                                      {booking.payment_status === 'pending' &&
                                        !['cancelled', 'rejected'].includes(booking.status) && (
                                          <button
                                            onClick={() => handleSimulatedPayment(booking.id)}
                                            disabled={payingBookingId === booking.id}
                                            className="btn-primary w-full justify-center"
                                          >
                                            {payingBookingId === booking.id ? (
                                              <><Loader2 size={16} className="animate-spin" /> Processing demo payment...</>
                                            ) : (
                                              <><CreditCard size={16} /> Simulate Payment</>
                                            )}
                                          </button>
                                        )}
                                      {booking.payment_status === 'success' && (
                                        <p className="text-xs text-emerald-600">
                                          Demo payment recorded. Ref: {booking.payment_transaction_ref}
                                        </p>
                                      )}
                                      {booking.payment_status === 'pending' &&
                                        ['cancelled', 'rejected'].includes(booking.status) && (
                                          <p className="text-xs text-muted">
                                            Payment is not available for a cancelled or rejected booking.
                                          </p>
                                        )}
                                    </div>
                                  )}
                                  {['pending', 'accepted', 'confirmed'].includes(booking.status) && (
                                    <button
                                      onClick={() => handleCancel(booking.id)}
                                      className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50"
                                    >
                                      <XCircle size={16} />Cancel booking
                                    </button>
                                  )}
                                  {booking.status === 'completed' && (
                                    <button
                                      onClick={() => handleReview(booking)}
                                      className="btn-secondary w-full justify-start"
                                    >
                                      <Star size={16} />Leave a review
                                    </button>
                                  )}
                                  <button className="btn-ghost w-full justify-start">
                                    <MessageSquare size={16} />Message professional
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}