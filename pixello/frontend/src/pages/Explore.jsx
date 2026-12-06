import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, ChevronDown, MapPin, Star, Briefcase, X } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import ProfessionalCard from '../components/home/ProfessionalCard';
import { CardSkeleton } from '../components/ui/Skeleton';
import SectionHeader from '../components/home/SectionHeader';

const categories = [
  { slug: 'photographers', name: 'Photographers', icon: 'Camera' },
  { slug: 'videographers', name: 'Videographers', icon: 'Video' },
  { slug: 'video-editors', name: 'Video Editors', icon: 'Clapperboard' },
  { slug: 'graphic-designers', name: 'Graphic Designers', icon: 'PenTool' },
  { slug: 'content-creators', name: 'Content Creators', icon: 'Smartphone' },
  { slug: 'event-filmmakers', name: 'Event Filmmakers', icon: 'PartyPopper' },
  { slug: 'animators', name: 'Animators', icon: 'Film' },
  { slug: 'illustrators', name: 'Illustrators', icon: 'PenTool' },
];

const cities = [
  'Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Pune', 'Chennai',
  'Kolkata', 'Ahmedabad', 'Noida', 'Gurgaon', 'Jaipur', 'Lucknow'
];

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { notify } = useToast();

  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('rating');

  // Extract initial params from URL
  useEffect(() => {
    const service = searchParams.get('service') || '';
    const location = searchParams.get('location') || '';
    const date = searchParams.get('date') || '';

    if (service) setActiveCategory(service);
    if (location) setSelectedCity(location);
  }, [searchParams]);

  const fetchProfessionals = useCallback(async (pageNum = 1, append = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeCategory) params.set('category_slug', activeCategory);
      if (selectedCity) params.set('city', selectedCity);
      if (minPrice) params.set('min_price', minPrice);
      if (maxPrice) params.set('max_price', maxPrice);
      if (minRating > 0) params.set('min_rating', minRating);
      params.set('sort', sortBy);
      params.set('page', pageNum);
      params.set('limit', 12);

      const response = await api.get(`/professionals?${params.toString()}`);
      const data = response.data.data;
      console.log('Fetched professionals:', data.professionals);
      if (append) {
        setProfessionals((prev) => [...prev, ...data.professionals]);
      } else {
        setProfessionals(data.professionals);
      }
      setTotal(data.total);
      setHasMore(data.professionals.length === 12);
    } catch (error) {
      notify('Failed to load professionals', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, selectedCity, minPrice, maxPrice, minRating, sortBy, notify]);

  useEffect(() => {
    fetchProfessionals(1, false);
  }, [fetchProfessionals]);

  const handleFilterChange = () => {
    setPage(1);
    fetchProfessionals(1, false);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    setActiveCategory('');
    setSelectedCity('');
    setMinPrice('');
    setMaxPrice('');
    setMinRating(0);
    setSortBy('rating');
    setPage(1);
    fetchProfessionals(1, false);
  };

  const hasActiveFilters = activeCategory || selectedCity || minPrice || maxPrice || minRating > 0;

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProfessionals(nextPage, true);
    }
  };

  const CategoryIcon = ({ slug, active }) => {
    const icons = {
      'photographers': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M12 1v7M12 16v7M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M2 12h7M15 12h7M4.93 19.07l4.24-4.24M14.83 9.17l4.24-4.24"/></svg>,
      'videographers': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>,
      'video-editors': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="7" x2="22" y2="7"/><line x1="2" y1="17" x2="22" y2="17"/></svg>,
      'graphic-designers': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>,
      'content-creators': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>,
      'event-filmmakers': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
      'animators': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="7" x2="22" y2="7"/><line x1="2" y1="17" x2="22" y2="17"/></svg>,
      'illustrators': <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>,
    };
    return icons[slug] || <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>;
  };

  return (
    <div className="pt-28 min-h-screen">
      {/* Hero Search Section */}
      <section className="relative bg-gradient-to-b from-accent/5 to-transparent py-16 lg:py-24">
        <div className="container-x">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">Find your creative partner</h1>
            <p className="text-lg text-muted mb-8">
              Search 1000+ verified photographers, videographers, editors, and designers
            </p>
            <SearchBar onSearch={(params) => {
              Object.entries(params).forEach(([key, value]) => {
                if (value) {
                  if (key === 'service') setActiveCategory(value);
                  else if (key === 'location') setSelectedCity(value);
                }
              });
              setPage(1);
              fetchProfessionals(1, false);
            }} initialService={activeCategory} initialLocation={selectedCity} />
          </motion.div>
        </div>
      </section>

      {/* Results Section */}
      <section className="container-x py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              {/* Mobile filter toggle */}
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="btn-secondary w-full lg:hidden flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2"><Filter size={18} />Filters</span>
                <ChevronDown size={18} className={filtersOpen ? 'rotate-180' : ''} />
              </button>

              <AnimatePresence>
                {(filtersOpen || true) && (
                  <motion.div
                    key="filters"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="lg:block hidden overflow-hidden"
                  >
                    <div className="glass rounded-2xl border border-line p-5 shadow-soft space-y-6">
                      {/* Category Filter */}
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Briefcase size={18} />Category
                        </h3>
                        <div className="space-y-2">
                          {categories.map((cat) => (
                            <label
                              key={cat.slug}
                              className={`flex items-center gap-3 rounded-xl p-3 cursor-pointer transition ${
                                activeCategory === cat.slug
                                  ? 'bg-accent/10 border border-accent/30'
                                  : 'bg-card hover:bg-accent/5 border border-line'
                              }`}
                            >
                              <input
                                type="radio"
                                name="category"
                                value={cat.slug}
                                checked={activeCategory === cat.slug}
                                onChange={(e) => {
                                  setActiveCategory(e.target.value);
                                  handleFilterChange();
                                }}
                                className="h-4 w-4 text-accent border-line focus:ring-accent"
                              />
                              <span className="flex items-center gap-2 text-sm font-medium">
                                <CategoryIcon slug={cat.slug} />
                                {cat.name}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* City Filter */}
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <MapPin size={18} />Location
                        </h3>
                        <select
                          value={selectedCity}
                          onChange={(e) => {
                            setSelectedCity(e.target.value);
                            handleFilterChange();
                          }}
                          className="w-full rounded-xl border border-line bg-card px-4 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        >
                          <option value="">All cities</option>
                          {cities.map((city) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>

                      {/* Price Range */}
                      <div>
                        <h3 className="font-semibold mb-3">Price range (₹/hr)</h3>
                        <div className="flex items-center gap-3">
                          <input
                            type="number"
                            placeholder="Min"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="flex-1 rounded-xl border border-line bg-card px-4 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                          />
                          <span className="text-muted">to</span>
                          <input
                            type="number"
                            placeholder="Max"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="flex-1 rounded-xl border border-line bg-card px-4 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                          />
                        </div>
                        <button
                          onClick={() => {
                            handleFilterChange();
                          }}
                          className="mt-3 btn-secondary w-full text-sm"
                        >
                          Apply price filter
                        </button>
                      </div>

                      {/* Rating Filter */}
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <Star size={18} className="fill-current" />Minimum rating
                        </h3>
                        <div className="flex items-center gap-3">
                          {[1, 2, 3, 4, 4.5].map((rating) => (
                            <button
                              key={rating}
                              onClick={() => {
                                setMinRating(minRating === rating ? 0 : rating);
                                handleFilterChange();
                              }}
                              className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                                minRating >= rating
                                  ? 'bg-accent text-white'
                                  : 'bg-card border border-line hover:border-accent/50'
                              }`}
                            >
                              {rating}+
                            </button>
                          ))}
                          <button
                            onClick={() => {
                              setMinRating(0);
                              handleFilterChange();
                            }}
                            className="flex-1 rounded-xl border border-line py-2 text-sm text-muted hover:border-accent/50"
                          >
                            Any
                          </button>
                        </div>
                      </div>

                      {/* Sort By */}
                      <div>
                        <h3 className="font-semibold mb-3">Sort by</h3>
                        <select
                          value={sortBy}
                          onChange={(e) => {
                            setSortBy(e.target.value);
                            handleFilterChange();
                          }}
                          className="w-full rounded-xl border border-line bg-card px-4 py-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        >
                          <option value="rating">Highest rated</option>
                          <option value="reviews">Most reviews</option>
                          <option value="price_asc">Price: Low to high</option>
                          <option value="price_desc">Price: High to low</option>
                          <option value="experience">Most experienced</option>
                          <option value="newest">Newest</option>
                        </select>
                      </div>

                      {hasActiveFilters && (
                        <button
                          onClick={clearFilters}
                          className="btn-ghost w-full text-sm"
                        >
                          <X size={16} className="mr-1" />Clear all filters
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </aside>

          {/* Results */}
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-muted">
                  {total} {total === 1 ? 'professional' : 'professionals'} found
                </p>
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {loading && professionals.length === 0 ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                >
                  {Array.from({ length: 12 }, (_, i) => <CardSkeleton key={i} />)}
                </motion.div>
              ) : professionals.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-16"
                >
                  <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No professionals found</h3>
                  <p className="text-muted mb-6">Try adjusting your filters or search criteria</p>
                  <button onClick={clearFilters} className="btn-primary">Clear all filters</button>
                </motion.div>
              ) : (
                <>
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  >
                    {professionals.map((pro) => (
                      <ProfessionalCard key={pro.id} pro={pro} />
                    ))}
                  </motion.div>

                  {hasMore && (
                    <motion.div
                      key="loadmore"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center mt-10"
                    >
                      <button
                        onClick={loadMore}
                        disabled={loading}
                        className="btn-secondary"
                      >
                        {loading ? 'Loading...' : 'Load more'}
                      </button>
                    </motion.div>
                  )}
                </>
              )}
            </AnimatePresence>
          </main>
        </div>
      </section>
    </div>
  );
}

// SearchBar component for Explore page
function SearchBar({ onSearch, initialService, initialLocation }) {
  const [service, setService] = useState(initialService || '');
  const [location, setLocation] = useState(initialLocation || '');
  const [date, setDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (service.trim()) params.service = service.trim();
    if (location.trim()) params.location = location.trim();
    if (date) params.date = date;
    onSearch(params);
  };

  const field = 'flex flex-1 items-center gap-3 px-5 py-3 text-left';
  const input = 'w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted';

  return (
    <form onSubmit={handleSubmit} role="search" aria-label="Find a creative professional"
      className="mx-auto w-full max-w-3xl rounded-full border border-line bg-bg p-2 shadow-lift">
      <div className="flex flex-col sm:flex-row items-center gap-3 sm:items-stretch">
        <label className={field} style={{ flex: '1 1 200px' }}>
          <Briefcase size={18} className="text-muted" />
          <span className="w-full"><span className="block text-xs font-semibold">Service</span>
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className={input}
            >
              <option value="">All services</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </span>
        </label>
        <label className={field} style={{ flex: '1 1 200px' }}>
          <MapPin size={18} className="text-muted" />
          <span className="w-full"><span className="block text-xs font-semibold">Location</span>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={input}
            >
              <option value="">All locations</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </span>
        </label>
        <label className={field} style={{ flex: '1 1 150px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="w-full"><span className="block text-xs font-semibold">Date</span>
            <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={(e) => setDate(e.target.value)} className={input} />
          </span>
        </label>
        <button type="submit" className="btn-primary !px-6 whitespace-nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg><span className="ml-1">Search</span></button>
      </div>
    </form>
  );
}