
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/ui/SafeImage';

export default function Favorites() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingIds, setRemovingIds] = useState([]);

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setProfessionals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await api.get('/favorites');

      setProfessionals(
        response.data?.data?.favorites || []
      );
    } catch (error) {
      console.error(
        'Fetch favorites error:',
        error.response?.data || error
      );

      notify(
        error.response?.data?.message || 'Failed to load favorites',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [user, notify]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const removeFavorite = async (favoriteId) => {
    if (!favoriteId || removingIds.includes(favoriteId)) return;

    try {
      setRemovingIds(prev => [...prev, favoriteId]);

      await api.delete(`/favorites/item/${favoriteId}`);

      setProfessionals(prev =>
        prev.filter(prof => prof.favorite_id !== favoriteId)
      );

      notify('Removed from favorites', 'success');
    } catch (error) {
      console.error(
        'Remove favorite error:',
        error.response?.data || error
      );

      notify(
        error.response?.data?.message || 'Failed to remove favorite',
        'error'
      );
    } finally {
      setRemovingIds(prev =>
        prev.filter(id => id !== favoriteId)
      );
    }
  };

  if (!user) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x py-12 text-center">
          <Heart size={36} className="mx-auto mb-4 text-accent" />

          <h1 className="text-3xl font-bold mb-4">
            Your Favorites
          </h1>

          <p className="text-muted mb-6">
            Sign in to view your saved professionals.
          </p>

          <Link to="/explore" className="btn-primary">
            Browse Professionals
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-12">
        <div className="max-w-4xl mx-auto">

          <div className="glass rounded-2xl border border-line p-6 mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Your Favorites
            </h1>

            <p className="text-muted">
              Professionals you've saved for later
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(n => (
                <div
                  key={n}
                  className="glass rounded-2xl border border-line p-4 animate-pulse"
                >
                  <div className="aspect-[4/3] bg-line rounded-lg mb-4" />
                  <div className="h-5 bg-line rounded mb-2" />
                  <div className="h-4 bg-line rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : professionals.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <Heart
                size={36}
                className="mx-auto mb-4 text-accent"
              />

              <h3 className="text-xl font-semibold mb-2">
                No favorites yet
              </h3>

              <p className="text-muted mb-5">
                Save creatives you like by clicking the heart icon.
              </p>

              <Link to="/explore" className="btn-primary">
                Browse Professionals
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {professionals.map((prof, index) => (
                <motion.div
                  key={prof.favorite_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="glass rounded-2xl border border-line overflow-hidden shadow-soft"
                >
                  <Link
                    to={`/professionals/${prof.id}`}
                    className="block"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <SafeImage
                        src={prof.avatar_url}
                        alt={prof.name || 'Professional'}
                        className="w-full h-full object-cover"
                      />

                      {prof.is_verified && (
                        <span className="absolute top-2 right-2 grid h-6 w-6 place-items-center rounded-full bg-emerald-500">
                          <Award size={12} className="text-white" />
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="p-4">
                    <Link to={`/professionals/${prof.id}`}>
                      <h3 className="font-semibold text-lg mb-1">
                        {prof.name}
                      </h3>
                    </Link>

                    <p className="text-muted text-sm mb-2">
                      {prof.professional_headline || 'Creative Professional'}
                    </p>

                    <div className="flex items-center gap-2 text-sm text-muted mb-3">
                      <Star
                        size={14}
                        className="fill-current text-accent"
                      />

                      <span>
                        {Number(prof.rating_avg) > 0
                          ? Number(prof.rating_avg).toFixed(1)
                          : '—'}
                      </span>
                    </div>

                    <button
                      onClick={() => removeFavorite(prof.favorite_id)}
                      disabled={removingIds.includes(prof.favorite_id)}
                      className="btn-ghost p-2 rounded-xl text-red-500 hover:bg-red-50 disabled:opacity-50"
                      aria-label="Remove from favorites"
                    >
                      <Heart size={18} className="fill-current" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
