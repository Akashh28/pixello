
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  MapPin,
  Calendar,
  Clock,
  CheckCircle,
  MessageSquare,
  ArrowLeft,
  Camera,
  Video,
  PenTool,
  Smartphone,
  PartyPopper,
  Film,
  Clapperboard,
  ArrowRight,
  User,
  Shield,
  Award,
  Package,
  Truck,
  RotateCcw,
  AlertCircle,
  X,
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/ui/SafeImage';

const categoryIcons = {
  photographers: Camera,
  videographers: Video,
  'video-editors': Clapperboard,
  'graphic-designers': PenTool,
  'content-creators': Smartphone,
  'event-filmmakers': PartyPopper,
  animators: Film,
  illustrators: PenTool,
};

const getServicePriceInfo = (service) => {
  if (service?.hourly_price != null) {
    return {
      price: service.hourly_price,
      type: 'hourly',
      label: 'Per Hour',
    };
  }

  if (service?.day_price != null) {
    return {
      price: service.day_price,
      type: 'full_day',
      label: 'Per Day',
    };
  }

  if (service?.project_price != null) {
    return {
      price: service.project_price,
      type: 'project',
      label: 'Per Project',
    };
  }

  return {
    price: 0,
    type: 'project',
    label: 'Per Project',
  };
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

// Returns today's date in local YYYY-MM-DD format.
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { notify } = useToast();

  const [service, setService] = useState(null);
  const [professional, setProfessional] = useState(null);

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [bookingData, setBookingData] = useState({
    booking_date: '',
    start_time: '',
    end_time: '',
    booking_type: 'hourly',
    notes: '',
  });
<<<<<<< HEAD
=======
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [availabilitySlots, setAvailabilitySlots] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
>>>>>>> origin/main

  // Fetch service details
  useEffect(() => {
    let isMounted = true;

<<<<<<< HEAD
    const fetchService = async () => {
      setLoading(true);
      setService(null);
      setProfessional(null);

      try {
        const response = await api.get(`/services/${id}`);

        const serviceData =
          response.data?.data?.service ??
          response.data?.data;

        if (!serviceData || !serviceData.id) {
          throw new Error('Invalid service response');
        }

        if (!isMounted) return;

        setService(serviceData);
        setProfessional(serviceData.professional || null);

        const priceInfo = getServicePriceInfo(serviceData);

        setBookingData({
          booking_date: '',
          start_time: '',
          end_time: '',
          booking_type: priceInfo.type,
          notes: '',
        });
      } catch (error) {
        console.error(
          'Service loading error:',
          error.response?.data || error
        );

        if (isMounted) {
          notify('Failed to load service details', 'error');
          navigate('/explore');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchService();

    return () => {
      isMounted = false;
    };
  }, [id, navigate, notify]);

  // Check whether the selected booking type has a price
  const availableBookingTypes = service
    ? [
        ['hourly', service.hourly_price, 'Hourly'],
        ['full_day', service.day_price, 'Daily'],
        ['project', service.project_price, 'Project'],
      ].filter(([, price]) => price != null)
    : [];

  // Booking form handlers
  const handleDateChange = (e) => {
    setBookingData((prev) => ({
      ...prev,
      booking_date: e.target.value,
    }));
=======
  useEffect(() => {
    if (!bookingData.booking_date || !professional?.id) {
      setAvailabilitySlots([]);
      return undefined;
    }

    let active = true;
    setAvailabilityLoading(true);
    api.get(`/availability/${professional.id}`, {
      params: { date: bookingData.booking_date },
    })
      .then((response) => {
        if (active) setAvailabilitySlots(response.data.data?.availability || []);
      })
      .catch(() => {
        if (active) setAvailabilitySlots([]);
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });

    return () => { active = false; };
  }, [bookingData.booking_date, professional?.id]);

  const fetchService = async () => {
    try {
      const response = await api.get(`/services/${id}`);
      const responseData = response.data.data;
      const serviceData = responseData.service || responseData;
      setService(serviceData);
      setProfessional(responseData.professional || serviceData.professional || null);
      const priceInfo = getServicePriceInfo(serviceData);
      setBookingData(prev => ({
        ...prev,
        booking_type: priceInfo.type,
      }));
    } catch (error) {
      notify('Failed to load service details', 'error');
      navigate('/explore');
    } finally {
      setLoading(false);
    }
>>>>>>> origin/main
  };

  const handleTimeChange = (e) => {
    setBookingData((prev) => ({
      ...prev,
      start_time: e.target.value,
    }));
  };

  const handleEndTimeChange = (e) => {
    setBookingData((prev) => ({
      ...prev,
      end_time: e.target.value,
    }));
  };

  const handleNotesChange = (e) => {
    setBookingData((prev) => ({
      ...prev,
      notes: e.target.value,
    }));
  };

  const handleBookingTypeChange = (type) => {
    setBookingData((prev) => ({
      ...prev,
      booking_type: type,
      start_time: '',
      end_time: '',
    }));
  };

  // Submit booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      notify('Please log in to book this service', 'info');

      navigate('/login', {
        state: {
          from: `/services/${id}`,
        },
      });

      return;
    }

    if (user.role !== 'customer') {
      notify('Only customers can book services', 'info');
      return;
    }

    if (
      professional?.user_id != null &&
      String(user.id) === String(professional.user_id)
    ) {
      notify('You cannot book your own service', 'info');
      return;
    }

    if (!bookingData.booking_date) {
      notify('Please select a booking date', 'error');
      return;
    }

    if (
      bookingData.booking_type === 'hourly' &&
      (!bookingData.start_time || !bookingData.end_time)
    ) {
      notify('Please select start time and end time', 'error');
      return;
    }

    if (
      bookingData.booking_type === 'hourly' &&
      bookingData.start_time >= bookingData.end_time
    ) {
      notify('End time must be later than start time', 'error');
      return;
    }

    const selectedTypeExists = availableBookingTypes.some(
      ([type]) => type === bookingData.booking_type
    );

    if (!selectedTypeExists) {
      notify('Please select a valid booking type', 'error');
      return;
    }

    setBookingLoading(true);

    try {
      const bookingPayload = {
        service_id: service.id,
        booking_date: bookingData.booking_date,
        booking_type: bookingData.booking_type,
        notes: bookingData.notes.trim(),
      };

      if (bookingData.booking_type === 'hourly') {
        bookingPayload.start_time = bookingData.start_time;
        bookingPayload.end_time = bookingData.end_time;
      }

      await api.post('/bookings', bookingPayload);

      notify('Booking request sent successfully!', 'success');

      setShowBookingModal(false);

      setBookingData({
        booking_date: '',
        start_time: '',
        end_time: '',
        booking_type: getServicePriceInfo(service).type,
        notes: '',
      });

      navigate('/bookings');
    } catch (error) {
      console.error(
        'Booking creation error:',
        error.response?.data || error
      );

      const message =
        error.response?.data?.message ||
        'Failed to create booking. Please try again.';

      notify(message, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading state
  if (loading || !service) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x py-12">
          <div className="max-w-4xl mx-auto space-y-6">
            {Array.from({ length: 3 }, (_, index) => (
              <motion.div
                key={index}
                className="glass rounded-2xl border border-line p-6 animate-pulse"
              >
                <div className="h-6 bg-line rounded w-1/4 mb-4" />

                <div className="grid grid-cols-3 gap-4">
                  <div className="h-4 bg-line rounded" />
                  <div className="h-4 bg-line rounded" />
                  <div className="h-4 bg-line rounded" />
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const IconComponent =
    categoryIcons[professional?.category_slug] || User;

  const isOwnService =
    professional?.user_id != null &&
    user &&
    String(user.id) === String(professional.user_id);

  const canBook =
    user?.role === 'customer' && !isOwnService;

  const priceInfo = getServicePriceInfo(service);

  return (
    <div className="pt-28 min-h-screen">

      {/* HERO SECTION */}
      <section className="relative">
        <div className="relative aspect-[16/9] w-full max-w-5xl mx-auto overflow-hidden rounded-b-3xl">

          {service.cover_image_url ? (
            <img
              src={service.cover_image_url}
              alt={service.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-accent/20 to-purple-500/20" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
            <div className="container-x max-w-5xl mx-auto">

              <Link
                to="/explore"
                className="btn-ghost p-2 lg:hidden text-white hover:bg-white/10 mb-4 inline-block"
                aria-label="Back"
              >
                <ArrowLeft size={20} />
              </Link>

              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">

                <div>
                  <div className="flex items-center gap-2 mb-2">

                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-accent/20 text-accent border border-accent/30">
                      {service.category}
                    </span>

                    {service.is_featured && (
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                        <Star size={12} className="fill-current" />
                        Featured
                      </span>
                    )}

                  </div>

                  <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                    {service.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">

                    <span className="flex items-center gap-1">
                      <IconComponent size={16} className="text-accent" />
                      {professional?.name || 'Professional'}
                    </span>

                    {professional?.city && (
                      <span className="flex items-center gap-1">
                        <MapPin size={16} />
                        {professional.city}
                      </span>
                    )}

                    {professional?.is_verified && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Shield size={14} />
                        Verified
                      </span>
                    )}

                  </div>
                </div>

                <div className="flex flex-col items-end gap-4 lg:self-end">

                  <div className="text-right">
                    <p className="text-3xl lg:text-4xl font-bold text-white">
                      {formatCurrency(priceInfo.price)}
                    </p>

                    <p className="text-white/70 text-sm">
                      {priceInfo.label}
                    </p>
                  </div>

                  {canBook && (
                    <button
                      onClick={() => setShowBookingModal(true)}
                      className="btn-primary px-8 py-4 text-lg w-full lg:w-auto"
                    >
                      <Calendar size={20} className="mr-2" />
                      Book This Service
                    </button>
                  )}

                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="container-x py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* MAIN CONTENT COLUMN */}
            <div className="lg:col-span-2 space-y-8">

              {/* DESCRIPTION */}
              <div className="glass rounded-2xl border border-line p-6 lg:p-8 shadow-soft">

                <h2 className="text-2xl font-bold mb-4">
                  About this Service
                </h2>

                <div className="prose prose-invert max-w-none text-muted leading-relaxed whitespace-pre-wrap">
                  {service.description || 'No description available.'}
                </div>

                {service.features?.length > 0 && (
                  <div className="mt-6">

                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle size={20} className="text-emerald-500" />
                      What's Included
                    </h3>

                    <ul className="space-y-2">
                      {service.features.map((feature, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-2 text-muted"
                        >
                          <CheckCircle
                            size={18}
                            className="text-emerald-500 flex-shrink-0"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                  </div>
                )}

              </div>

              {/* SERVICE DETAILS */}
              <div className="glass rounded-2xl border border-line p-6 lg:p-8 shadow-soft">

                <h2 className="text-2xl font-bold mb-6">
                  Service Details
                </h2>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

                  {/* PRICING */}
                  <div>

                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Package size={20} className="text-accent" />
                      Pricing & Duration
                    </h4>

                    <dl className="space-y-4">

                      <div className="flex justify-between items-center p-3 bg-card rounded-xl border border-line/50">
                        <dt className="text-muted">Price</dt>
                        <dd className="text-2xl font-bold text-accent">
                          {formatCurrency(priceInfo.price)}
                        </dd>
                      </div>

                      <div className="flex justify-between items-center p-3 bg-card rounded-xl border border-line/50">
                        <dt className="text-muted">Pricing Type</dt>
                        <dd className="font-medium">
                          {priceInfo.label}
                        </dd>
                      </div>

                      {service.duration_hours && (
                        <div className="flex justify-between items-center p-3 bg-card rounded-xl border border-line/50">
                          <dt className="text-muted">Duration</dt>
                          <dd className="font-medium">
                            {service.duration_hours} hours
                          </dd>
                        </div>
                      )}

                      {service.delivery_days && (
                        <div className="flex justify-between items-center p-3 bg-card rounded-xl border border-line/50">
                          <dt className="text-muted">Delivery Time</dt>
                          <dd className="font-medium">
                            {service.delivery_days} business days
                          </dd>
                        </div>
                      )}

                      {service.revisions_included != null && (
                        <div className="flex justify-between items-center p-3 bg-card rounded-xl border border-line/50">
                          <dt className="text-muted">Revisions Included</dt>
                          <dd className="font-medium">
                            {service.revisions_included}
                          </dd>
                        </div>
                      )}

                    </dl>
                  </div>

                  {/* DELIVERY AND REQUIREMENTS */}
                  <div>

                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Truck size={20} className="text-accent" />
                      Delivery & Requirements
                    </h4>

                    <dl className="space-y-4">

                      {service.deliverables?.length > 0 && (
                        <div>
                          <dt className="text-muted mb-2">
                            Deliverables
                          </dt>

                          <ul className="space-y-1">
                            {service.deliverables.map((item, index) => (
                              <li
                                key={index}
                                className="flex items-center gap-2 text-sm text-muted"
                              >
                                <CheckCircle
                                  size={14}
                                  className="text-emerald-500"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {service.requirements?.length > 0 && (
                        <div>
                          <dt className="text-muted mb-2">
                            Requirements from Client
                          </dt>

                          <ul className="space-y-1">
                            {service.requirements.map((item, index) => (
                              <li
                                key={index}
                                className="flex items-center gap-2 text-sm text-muted"
                              >
                                <AlertCircle
                                  size={14}
                                  className="text-amber-500"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {service.cancellation_policy && (
                        <div>
                          <dt className="text-muted mb-2">
                            Cancellation Policy
                          </dt>

                          <dd className="text-sm text-muted">
                            {service.cancellation_policy}
                          </dd>
                        </div>
                      )}

                    </dl>
                  </div>
                </div>
              </div>

              {/* TAGS */}
              {service.tags?.length > 0 && (
                <div className="glass rounded-2xl border border-line p-6 shadow-soft">

                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Award size={20} className="text-accent" />
                    Skills & Tags
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {service.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 text-sm rounded-full bg-accent/10 text-accent border border-accent/20"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                </div>
              )}

            </div>

            {/* SIDEBAR */}
            <div className="space-y-6">

              {/* PROFESSIONAL CARD */}
              <div className="glass rounded-2xl border border-line p-6 shadow-soft sticky top-24">

                <div className="flex items-start gap-4">

                  <div className="relative flex-shrink-0">

                    {professional?.avatar_url ? (
                      <SafeImage
                        src={professional.avatar_url}
                        alt={professional.name}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                        <IconComponent size={28} />
                      </div>
                    )}

                    {professional?.is_verified && (
                      <span className="absolute bottom-0 right-0 grid h-5 w-5 place-items-center rounded-full bg-emerald-500">
                        <Shield size={12} className="text-white" />
                      </span>
                    )}

                  </div>

                  <div className="flex-1 min-w-0">

                    <Link
                      to={`/professionals/${professional?.id}`}
                      className="block"
                    >
                      <h3 className="font-semibold truncate hover:text-accent transition">
                        {professional?.name || 'Professional'}
                      </h3>
                    </Link>

                    <p className="text-sm text-muted truncate">
                      {professional?.category}
                    </p>

                    <div className="flex items-center gap-3 mt-2">

                      <div className="flex items-center gap-1">
                        <Star size={16} className="fill-current text-accent" />

                        <span className="font-medium">
                          {professional?.rating_avg != null &&
                          Number.isFinite(Number(professional.rating_avg))
                            ? Number(professional.rating_avg).toFixed(1)
                            : '—'}
                        </span>

                        <span className="text-muted">
                          ({professional?.review_count || 0})
                        </span>
                      </div>

                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-line/50 space-y-2">

                  <div className="flex items-center gap-2 text-sm text-muted">
                    <MapPin size={16} />
                    {professional?.city || 'Location not specified'}
                  </div>

                  {professional?.experience_years && (
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <Award size={16} />
                      {professional.experience_years}+ years experience
                    </div>
                  )}

                  {professional?.languages?.length > 0 && (
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <MessageSquare size={16} />
                      {professional.languages.slice(0, 3).join(', ')}
                    </div>
                  )}

                  <Link
                    to={`/professionals/${professional?.id}`}
                    className="btn-secondary w-full justify-center mt-4"
                  >
                    View Full Profile
                    <ArrowRight size={14} className="ml-1" />
                  </Link>

                </div>
              </div>

              {/* BOOKING SUMMARY */}
              <div
                className="glass rounded-2xl border border-line p-6 shadow-soft sticky top-24"
                style={{ top: 'calc(6rem + 24px + 1.5rem)' }}
              >

                <h3 className="font-semibold mb-4">
                  Booking Summary
                </h3>

                <dl className="space-y-3 mb-4">

                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">
                      {service.title}
                    </dt>

                    <dd className="font-medium text-accent">
                      {formatCurrency(priceInfo.price)}
                    </dd>
                  </div>

                  {service.duration_hours && (
                    <div className="flex justify-between text-sm">
                      <dt className="text-muted">Duration</dt>
                      <dd>{service.duration_hours} hours</dd>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <dt className="text-muted">Type</dt>
                    <dd>{priceInfo.label}</dd>
                  </div>

                  <div className="flex justify-between border-t border-line/50 pt-3">
                    <dt className="font-semibold">Starting Total</dt>
                    <dd className="font-semibold text-lg text-accent">
                      {formatCurrency(priceInfo.price)}
                    </dd>
                  </div>

                </dl>

                {canBook ? (
                  <button
                    onClick={() => setShowBookingModal(true)}
                    className="btn-primary w-full py-3"
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RotateCcw size={18} className="animate-spin" />
                        Processing...
                      </span>
                    ) : (
                      'Book Now'
                    )}
                  </button>
                ) : !user ? (
                  <div className="space-y-2">

                    <p className="text-sm text-muted text-center">
                      Sign in to book this service
                    </p>

                    <button
                      onClick={() =>
                        navigate('/login', {
                          state: { from: `/services/${id}` },
                        })
                      }
                      className="btn-primary w-full py-3"
                    >
                      Sign In to Book
                    </button>

                  </div>
                ) : isOwnService ? (
                  <p className="text-sm text-muted text-center">
                    This is your own service
                  </p>
                ) : (
                  <p className="text-sm text-muted text-center">
                    Only customers can book services
                  </p>
                )}

              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* BOOKING MODAL */}
      <AnimatePresence>
        {showBookingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowBookingModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-bg rounded-3xl border border-line w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl"
            >

              {/* MODAL HEADER */}
              <div className="p-6 border-b border-line/50 flex items-center justify-between">

                <h2
                  id="booking-modal-title"
                  className="text-xl font-bold"
                >
                  Book {service.title}
                </h2>

                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="btn-ghost p-2"
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>

              </div>

              {/* BOOKING FORM */}
              <form
                onSubmit={handleBookingSubmit}
                className="p-6 space-y-6"
              >

                {/* DATE */}
                <div>

                  <label
                    htmlFor="booking_date"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Date <span className="text-accent">*</span>
                  </label>

                  <input
                    id="booking_date"
                    type="date"
                    value={bookingData.booking_date}
                    onChange={handleDateChange}
                    min={getTodayDate()}
                    className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    required
                  />
<<<<<<< HEAD

=======
                  {bookingData.booking_date && (
                    <div className="mt-3 rounded-xl border border-line bg-card/60 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted mb-2">Availability for this date</p>
                      {availabilityLoading ? (
                        <p className="text-sm text-muted">Checking available hours...</p>
                      ) : availabilitySlots.length === 0 ? (
                        <p className="text-sm text-muted">No custom schedule is set. Standard hourly requests are available between 9:00 AM and 6:00 PM.</p>
                      ) : availabilitySlots.some((slot) => Number(slot.is_available) === 1) ? (
                        <div className="flex flex-wrap gap-2">
                          {availabilitySlots.filter((slot) => Number(slot.is_available) === 1).map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => setBookingData((current) => ({
                                ...current,
                                start_time: slot.start_time.slice(0, 5),
                                end_time: slot.end_time.slice(0, 5),
                              }))}
                              className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-accent hover:bg-accent/20 transition"
                            >
                              {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-red-300">This professional has marked this date unavailable.</p>
                      )}
                    </div>
                  )}
>>>>>>> origin/main
                </div>

                {/* HOURLY TIMES */}
                {bookingData.booking_type === 'hourly' && (
                  <div className="grid grid-cols-2 gap-3">

                    <div>

                      <label
                        htmlFor="start_time"
                        className="block text-sm font-medium mb-1.5"
                      >
                        Start Time <span className="text-accent">*</span>
                      </label>

                      <input
                        id="start_time"
                        type="time"
                        value={bookingData.start_time}
                        onChange={handleTimeChange}
                        className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        required
                      />

                    </div>

                    <div>

                      <label
                        htmlFor="end_time"
                        className="block text-sm font-medium mb-1.5"
                      >
                        End Time <span className="text-accent">*</span>
                      </label>

                      <input
                        id="end_time"
                        type="time"
                        value={bookingData.end_time}
                        onChange={handleEndTimeChange}
                        min={bookingData.start_time || undefined}
                        className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        required
                      />

                    </div>
                  </div>
                )}

                {/* BOOKING TYPE */}
                <div>

                  <label className="block text-sm font-medium mb-1.5">
                    Booking Type <span className="text-accent">*</span>
                  </label>

                  <div className="grid grid-cols-3 gap-2">

                    {availableBookingTypes.map(([type]) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleBookingTypeChange(type)}
                        className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                          bookingData.booking_type === type
                            ? 'border-accent bg-accent/10 text-accent'
                            : 'border-line hover:border-accent/50 text-muted'
                        }`}
                      >
                        {type === 'full_day'
                          ? 'Daily'
                          : type.charAt(0).toUpperCase() + type.slice(1)}
                      </button>
                    ))}

                  </div>

                  {availableBookingTypes.length === 0 && (
                    <p className="text-sm text-red-400 mt-2">
                      No valid booking price is configured for this service.
                    </p>
                  )}

                </div>

                {/* NOTES */}
                <div>

                  <label
                    htmlFor="notes"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Notes (Optional)
                  </label>

                  <textarea
                    id="notes"
                    value={bookingData.notes}
                    onChange={handleNotesChange}
                    rows={3}
                    placeholder="Any specific requirements, location details, or questions for the professional..."
                    className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 resize-none"
                  />

                </div>

                {/* SELECTED PRICE */}
                <div className="flex items-center justify-between border-t border-line/50 pt-4">
                  <span className="text-muted">
                    Selected service price
                  </span>

                  <span className="text-lg font-bold text-accent">
                    {formatCurrency(
                      service[ 
                        bookingData.booking_type === 'hourly'
                          ? 'hourly_price'
                          : bookingData.booking_type === 'full_day'
                            ? 'day_price'
                            : 'project_price'
                      ]
                    )}
                  </span>
                </div>

                {/* FORM ACTIONS */}
                <div className="flex gap-3 pt-4 border-t border-line/50">

                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="btn-ghost flex-1"
                    disabled={bookingLoading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={bookingLoading || availableBookingTypes.length === 0}
                    className="btn-primary flex-1"
                  >
                    {bookingLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <RotateCcw size={18} className="animate-spin" />
                        Booking...
                      </span>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>

                </div>

              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
