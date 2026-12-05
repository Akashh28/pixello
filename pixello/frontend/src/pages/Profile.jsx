import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Award, Calendar, Heart, Settings, Camera } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/ui/SafeImage';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [user?.role, user?.id]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/profiles/${user?.role}/${user?.id}`);
      setProfile(response.data.data);
    } catch (error) {
      notify('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getCompleteProfileUrl = () => {
    if (user?.role === 'professional') return '/dashboard/services';
    if (user?.role === 'business') return '/dashboard/team';
    return '/dashboard';
  };

  if (loading) {
    return (
      <div className="pt-28 min-h-screen">
        <section className="container-x py-12">
          <div className="max-w-4xl mx-auto">
            <div className="glass rounded-2xl border border-line p-8 mb-6 animate-pulse">
              <div className="h-8 bg-line rounded w-1/3 mb-4" />
              <div className="h-4 bg-line rounded w-1/2 mb-2" />
              <div className="h-4 bg-line rounded w-1/4" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  const profileData = profile || user;

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass rounded-2xl border border-line p-8 mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {profileData?.avatar_url ? (
                    <img
                      src={profileData.avatar_url}
                      alt={profileData.full_name}
                      className="w-20 h-20 rounded-xl object-cover border-3 border-white"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-accent/10 flex items-center justify-center">
                      <User size={32} className="text-accent" />
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{profileData?.full_name || user?.full_name || 'User'}</h1>
                  <p className="text-muted">{profileData?.role || user?.role} • {profileData?.category || ''}</p>
                </div>
              </div>
              <Link
                to={getCompleteProfileUrl()}
                className="btn-primary whitespace-nowrap"
              >
                <Settings size={16} className="mr-2" />
                Complete Profile
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl border border-line p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-accent" />
                  <div>
                    <p className="text-sm text-muted">Email</p>
                    <p className="font-medium">{profileData?.email || user?.email}</p>
                  </div>
                </div>
                {profileData?.phone && (
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-accent" />
                    <div>
                      <p className="text-sm text-muted">Phone</p>
                      <p className="font-medium">{profileData.phone}</p>
                    </div>
                  </div>
                )}
                {profileData?.city && (
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-accent" />
                    <div>
                      <p className="text-sm text-muted">Location</p>
                      <p className="font-medium">{profileData.city}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass rounded-2xl border border-line p-6"
            >
              <h2 className="text-xl font-semibold mb-4">Profile Status</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-muted">Completion</span>
                  <span className="font-medium">{profileData?.completion_percentage || 0}%</span>
                </div>
                <div className="h-2 bg-line rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${profileData?.completion_percentage || 0}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full bg-accent rounded-full"
                  />
                </div>
                {profileData?.is_verified && (
                  <div className="flex items-center gap-2 text-emerald-600">
                    <Award size={18} />
                    <span>Verified Professional</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}