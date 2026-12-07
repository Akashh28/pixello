
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, MapPin, Calendar, Clock, CheckCircle, MessageSquare,
  Heart, Share2, ArrowLeft, Camera, Video, PenTool,
  Smartphone, PartyPopper, Film, Clapperboard,
  ArrowRight, User, Shield, Award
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

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

const getServicePriceInfo = (service) => {
  if (service.hourly_price != null) {
    return {
      price: service.hourly_price,
      type: 'hourly',
      label: 'Per Hour',
    };
  }

  if (service.day_price != null) {
    return {
      price: service.day_price,
      type: 'daily',
      label: 'Per Day',
    };
  }

  if (service.project_price != null) {
    return {
      price: service.project_price,
      type: 'project',
      label: 'Per Project',
    };
  }

  return {
    price: 0,
    type: 'hourly',
    label: 'Per Hour',
  };
};

export default function ProfessionalProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { notify } = useToast();

  const [professional, setProfessional] = useState(null);
  const [services, setServices] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services');
  const [favorited, setFavorited] = useState(false);

  // Fetch profile data whenever the professional ID changes
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      setLoading(true);
      setProfessional(null);
      setServices([]);
      setPortfolio([]);
      setReviews([]);

      try {
        const response = await api.get(`/professionals/${id}`);

        if (!isMounted) return;

        const profile =
          response.data?.data?.professional ??
          response.data?.data;

        if (!profile || typeof profile !== 'object') {
          throw new Error('Invalid professional profile response');
        }

        setProfessional(profile);
      } catch (error) {
        console.error(
          'Professional profile error:',
          error.response?.data || error
        );

        if (isMounted) {
          notify('Failed to load professional profile', 'error');
          navigate('/explore');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const loadServices = async () => {
      try {
        const response = await api.get(`/professionals/${id}/services`);

        if (isMounted) {
          setServices(response.data?.data?.services || []);
        }
      } catch (error) {
        console.error('Services loading error:', error);
      }
    };

    const loadPortfolio = async () => {
      try {
        const response = await api.get(`/professionals/${id}/portfolio`);

        if (isMounted) {
          setPortfolio(response.data?.data?.items || []);
        }
      } catch (error) {
        console.error('Portfolio loading error:', error);
      }
    };

    const loadReviews = async () => {
      try {
        const response = await api.get(`/professionals/${id}/reviews`);

        if (isMounted) {
          setReviews(response.data?.data?.reviews || []);
        }
      } catch (error) {
        console.error('Reviews loading error:', error);
      }
    };

    const loadFavoriteStatus = async () => {
      if (!user) {
        setFavorited(false);
        return;
      }

      try {
        const response = await api.get(`/favorites/check/${id}`);

        if (isMounted) {
          setFavorited(
            response.data?.data?.is_favorited || false
          );
        }
      } catch (error) {
        console.error('Favorite status error:', error);
      }
    };

    loadProfile();
    loadServices();
    loadPortfolio();
    loadReviews();
    loadFavoriteStatus();

    return () => {
      isMounted = false;
    };
  }, [id, user, navigate, notify]);

  const toggleFavorite = async () => {
    if (!user) {
      notify('Please log in to add favorites', 'info');
      navigate('/login');
      return;
    }

    try {
      if (favorited) {
        await api.delete(`/favorites/${id}`);
        setFavorited(false);
        notify('Removed from favorites', 'success');
      } else {
        await api.post('/favorites', {
          professional_id: id,
        });

        setFavorited(true);
        notify('Added to favorites', 'success');
      }
    } catch (error) {
      console.error('Favorite update error:', error);
      notify('Failed to update favorites', 'error');
    }
  };

  // Navigate to the selected service's booking page
  const handleBookService = (service) => {
    if (!user) {
      notify('Please log in to book a service', 'info');

      navigate('/login', {
        state: {
          from: `/professionals/${id}`,
        },
      });

      return;
    }

    if (user.role !== 'customer') {
      notify('Only customers can book services', 'info');
      return;
    }

    if (!service?.id) {
      notify('Service not found', 'error');
      return;
    }

    navigate(`/services/${service.id}`);
  };

  // IMPORTANT: Do not access professional properties before this guard.
  if (loading || !professional) {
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
    categoryIcons[professional.category_slug] || User;

  const isOwnProfile =
    user && String(user.id) === String(professional.user_id);

  const canBook =
    user?.role === 'customer' && !isOwnProfile;

  return (
    <div className="pt-28 min-h-screen">

      {/* HERO SECTION */}
      <section className="relative">
        <div className="aspect-[21/9] w-full overflow-hidden">

          {professional.cover_image_url ? (
            <img
              src={professional.cover_image_url}
              alt={professional.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-accent/20 to-purple-500/20" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
            <div className="container-x max-w-6xl mx-auto">

              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">

                {/* PROFESSIONAL INFORMATION */}
                <div className="flex items-start gap-4">

                  <Link
                    to="/explore"
                    className="btn-ghost p-2 lg:hidden text-white hover:bg-white/10"
                    aria-label="Back"
                  >
                    <ArrowLeft size={20} />
                  </Link>

                  <div className="relative">

                    {professional.avatar_url ? (
                      <img
                        src={professional.avatar_url}
                        alt={professional.name}
                        className="w-24 h-24 rounded-xl object-cover border-4 border-white/20"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-xl bg-white/10 flex items-center justify-center text-white border-4 border-white/20">
                        <IconComponent size={36} />
                      </div>
                    )}

                    {professional.is_verified && (
                      <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-full bg-emerald-500">
                        <Shield size={12} className="text-white" />
                      </span>
                    )}

                  </div>

                  <div>

                    <div className="flex items-center gap-2 mb-1">

                      <h1 className="text-3xl lg:text-4xl font-bold text-white">
                        {professional.name}
                      </h1>

                      {professional.is_verified && (
                        <span className="flex items-center gap-1 text-white/90 text-sm">
                          <Shield size={14} className="text-emerald-400" />
                          Verified
                        </span>
                      )}

                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">

                      <span className="flex items-center gap-1">
                        <IconComponent size={16} className="text-accent" />
                        {professional.category}
                      </span>

                      {professional.city && (
                        <span className="flex items-center gap-1">
                          <MapPin size={16} />
                          {professional.city}
                        </span>
                      )}

                      {professional.experience_years && (
                        <span className="flex items-center gap-1">
                          <Award size={16} />
                          {professional.experience_years}+ years
                        </span>
                      )}

                    </div>
                  </div>
                </div>

                {/* RATING AND ACTIONS */}
                <div className="flex flex-wrap items-center gap-3 lg:self-end">

                  <div className="flex items-center gap-2 text-white/80">

                    <Star size={20} className="fill-current text-accent" />

                    <span className="text-lg font-bold">
                      {professional.rating_avg != null &&
                      Number.isFinite(Number(professional.rating_avg))
                        ? Number(professional.rating_avg).toFixed(1)
                        : '—'}
                    </span>

                    <span className="text-sm">
                      ({professional.review_count || 0} reviews)
                    </span>

                  </div>

                  {user && !isOwnProfile && (
                    <>
                      <button
                        onClick={toggleFavorite}
                        className={`btn-ghost p-3 rounded-xl transition ${
                          favorited ? 'bg-white/20' : ''
                        }`}
                        aria-label={
                          favorited
                            ? 'Remove from favorites'
                            : 'Add to favorites'
                        }
                      >
                        <Heart
                          size={20}
                          className={
                            favorited
                              ? 'fill-current text-red-400'
                              : 'text-white'
                          }
                        />
                      </button>

                      <button
                        className="btn-ghost p-3 rounded-xl text-white"
                        aria-label="Share"
                        onClick={() => {
                          if (navigator.share) {
                            navigator.share({
                              title: professional.name,
                              url: window.location.href,
                            }).catch(() => {});
                          } else {
                            navigator.clipboard?.writeText(
                              window.location.href
                            );
                            notify('Profile link copied', 'success');
                          }
                        }}
                      >
                        <Share2 size={20} />
                      </button>
                    </>
                  )}

                  {/* MAIN BOOK NOW BUTTON */}
                  {canBook && (
                    <button
                      onClick={() => {
                        if (services.length > 0) {
                          handleBookService(services[0]);
                        } else {
                          setActiveTab('services');
                          notify(
                            'No services are currently available',
                            'info'
                          );
                        }
                      }}
                      className="btn-primary px-6 py-3 text-lg"
                    >
                      <MessageSquare size={20} className="mr-2" />
                      Book Now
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
          className="max-w-6xl mx-auto"
        >

          {/* TABS */}
          <div
            className="flex gap-2 mb-8 bg-card rounded-xl p-1 border border-line"
            role="tablist"
          >
            {[
              { id: 'services', label: 'Services', count: services.length },
              { id: 'portfolio', label: 'Portfolio', count: portfolio.length },
              { id: 'reviews', label: 'Reviews', count: reviews.length },
              { id: 'about', label: 'About', count: 0 },
            ].map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-accent text-white shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}

                {tab.count > 0 && (
                  <span
                    className={`text-xs opacity-70 ${
                      activeTab === tab.id ? 'text-white/70' : ''
                    }`}
                  >
                    ({tab.count})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          <AnimatePresence mode="wait">

            {/* SERVICES TAB */}
            {activeTab === 'services' && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                  {services.length === 0 ? (
                    <div className="lg:col-span-2 text-center py-16 glass rounded-2xl border border-line">

                      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
                        <Camera size={28} />
                      </div>

                      <h3 className="text-xl font-semibold mb-2">
                        No services listed yet
                      </h3>

                      <p className="text-muted mb-4">
                        This professional hasn't added any services
                      </p>

                    </div>
                  ) : (
                    services.map((service, index) => (
                      <motion.article
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -2 }}
                        className="glass rounded-2xl border border-line overflow-hidden shadow-soft"
                      >
                        <div className="p-6">

                          <div className="flex items-start justify-between gap-4 mb-4">

                            <div>
                              <h3 className="text-xl font-semibold">
                                {service.title}
                              </h3>

                              <p className="text-muted mt-1 line-clamp-2">
                                {service.description}
                              </p>
                            </div>

                            <div className="flex-shrink-0 text-right">

                              <p className="text-2xl font-bold text-accent">
                                {formatCurrency(
                                  getServicePriceInfo(service).price
                                )}
                              </p>

                              <p className="text-sm text-muted">
                                /
                                {getServicePriceInfo(service).label
                                  .replace('Per ', '')
                                  .toLowerCase()}
                              </p>

                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted mb-4">

                            {service.duration_hours && (
                              <span className="flex items-center gap-1">
                                <Clock size={14} />
                                {service.duration_hours} hrs
                              </span>
                            )}

                            {service.delivery_days && (
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {service.delivery_days} days delivery
                              </span>
                            )}

                          </div>

                          <div className="flex flex-wrap gap-2 mb-4">
                            {service.tags?.slice(0, 5).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-1 text-xs rounded-full bg-accent/10 text-accent"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-3 pt-4 border-t border-line/50">

                            <Link
                              to={`/services/${service.id}`}
                              className="btn-secondary flex-1 justify-center"
                            >
                              View Details
                              <ArrowRight size={14} className="ml-1" />
                            </Link>

                            {canBook && (
                              <button
                                onClick={() => handleBookService(service)}
                                className="btn-primary flex-1"
                              >
                                Book Now
                              </button>
                            )}

                          </div>
                        </div>
                      </motion.article>
                    ))
                  )}

                </div>
              </motion.div>
            )}

            {/* PORTFOLIO TAB */}
            {activeTab === 'portfolio' && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >

                {portfolio.length === 0 ? (
                  <div className="text-center py-16 glass rounded-2xl border border-line">

                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
                      <Camera size={28} />
                    </div>

                    <h3 className="text-xl font-semibold mb-2">
                      No portfolio items yet
                    </h3>

                    <p className="text-muted">
                      This professional hasn't added any work samples
                    </p>

                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {portfolio.map((item, index) => (
                      <motion.article
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -4 }}
                        className="glass rounded-2xl border border-line overflow-hidden shadow-soft group"
                      >

                        <div className="relative aspect-[4/3] overflow-hidden">

                          <SafeImage
                            src={item.media_url}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                          <div className="absolute bottom-0 left-0 right-0 p-4 text-white">

                            <h4 className="font-semibold">
                              {item.title}
                            </h4>

                            {item.description && (
                              <p className="text-sm text-white/80 line-clamp-2">
                                {item.description}
                              </p>
                            )}

                          </div>
                        </div>

                        <div className="p-4 border-t border-line/50">

                          <div className="flex items-center justify-between">

                            <span className="text-sm text-muted capitalize">
                              {item.media_type}
                            </span>

                            {item.is_featured && (
                              <span className="text-xs font-medium text-accent flex items-center gap-1">
                                <Star size={12} className="fill-current" />
                                Featured
                              </span>
                            )}

                          </div>
                        </div>
                      </motion.article>
                    ))}

                  </div>
                )}

              </motion.div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >

                {reviews.length === 0 ? (
                  <div className="text-center py-16 glass rounded-2xl border border-line">

                    <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
                      <Star size={28} />
                    </div>

                    <h3 className="text-xl font-semibold mb-2">
                      No reviews yet
                    </h3>

                    <p className="text-muted">
                      Be the first to review this professional
                    </p>

                  </div>
                ) : (
                  <div className="space-y-4">

                    {reviews.map((review, index) => (
                      <motion.article
                        key={review.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        className="glass rounded-2xl border border-line p-6 shadow-soft"
                      >

                        <div className="flex items-start gap-4">

                          <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">

                            {review.client_avatar_url ? (
                              <img
                                src={review.client_avatar_url}
                                alt={review.client_name}
                                className="w-full h-full rounded-xl object-cover"
                              />
                            ) : (
                              <User size={24} />
                            )}

                          </div>

                          <div className="flex-1">

                            <div className="flex items-start justify-between">

                              <div>

                                <h4 className="font-semibold">
                                  {review.client_name}
                                </h4>

                                <div className="flex items-center gap-2 mt-1">

                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      size={16}
                                      className={`fill-current ${
                                        star <= review.rating
                                          ? 'text-accent'
                                          : 'text-line'
                                      }`}
                                    />
                                  ))}

                                  <span className="text-sm text-muted ml-2">
                                    {new Date(
                                      review.created_at
                                    ).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </span>

                                </div>
                              </div>

                              {review.service_title && (
                                <span className="text-sm text-muted px-2 py-1 bg-card rounded-lg">
                                  {review.service_title}
                                </span>
                              )}

                            </div>

                            <p className="text-muted mt-3">
                              {review.comment}
                            </p>

                          </div>
                        </div>
                      </motion.article>
                    ))}

                  </div>
                )}

              </motion.div>
            )}

            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >

                <div className="glass rounded-2xl border border-line p-6 lg:p-8 shadow-soft">

                  <h2 className="text-2xl font-bold mb-6">
                    About {professional.name}
                  </h2>

                  <div className="prose prose-invert max-w-none">

                    <p className="text-muted leading-relaxed whitespace-pre-wrap">
                      {professional.bio || 'No bio available yet.'}
                    </p>

                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                  {/* SKILLS */}
                  <div className="glass rounded-2xl border border-line p-6 shadow-soft">

                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <PenTool size={20} className="text-accent" />
                      Skills
                    </h3>

                    {professional.skills?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">

                        {professional.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-3 py-1 text-sm rounded-full bg-accent/10 text-accent"
                          >
                            {skill}
                          </span>
                        ))}

                      </div>
                    ) : (
                      <p className="text-muted">No skills listed</p>
                    )}

                  </div>

                  {/* EQUIPMENT */}
                  <div className="glass rounded-2xl border border-line p-6 shadow-soft">

                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Camera size={20} className="text-accent" />
                      Equipment
                    </h3>

                    {professional.equipment?.length > 0 ? (
                      <ul className="space-y-2">

                        {professional.equipment.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2 text-sm text-muted"
                          >
                            <CheckCircle
                              size={16}
                              className="text-emerald-500"
                            />
                            {item}
                          </li>
                        ))}

                      </ul>
                    ) : (
                      <p className="text-muted">No equipment listed</p>
                    )}

                  </div>

                  {/* LANGUAGES */}
                  <div className="glass rounded-2xl border border-line p-6 shadow-soft">

                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <MessageSquare size={20} className="text-accent" />
                      Languages
                    </h3>

                    {professional.languages?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">

                        {professional.languages.map((lang) => (
                          <span
                            key={lang}
                            className="px-3 py-1 text-sm rounded-full bg-card border border-line"
                          >
                            {lang}
                          </span>
                        ))}

                      </div>
                    ) : (
                      <p className="text-muted">No languages listed</p>
                    )}

                  </div>

                  {/* AVAILABILITY */}
                  <div className="glass rounded-2xl border border-line p-6 shadow-soft">

                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Calendar size={20} className="text-accent" />
                      Availability
                    </h3>

                    {professional.availability ? (
                      <p className="text-muted whitespace-pre-wrap">
                        {professional.availability}
                      </p>
                    ) : (
                      <p className="text-muted">
                        No availability info provided
                      </p>
                    )}

                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>
      </section>
    </div>
  );
}
