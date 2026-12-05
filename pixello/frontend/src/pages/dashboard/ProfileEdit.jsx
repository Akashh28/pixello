import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Save, Camera, Briefcase, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SafeImage from '../../components/ui/SafeImage';

export default function ProfileEdit() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/profiles/${user.role}/${user.id}`);
      setProfile(response.data.data || {});
    } catch (error) {
      // Start with defaults
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/profiles/${user.role}/${user.id}`, profile);
      notify('Profile updated successfully', 'success');
      navigate('/dashboard');
    } catch (error) {
      notify('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return null;
  }

  const isProfessional = user.role === 'professional';

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass rounded-2xl border border-line p-6 mb-8">
            <h1 className="text-2xl font-bold mb-4">Edit Profile</h1>
            <p className="text-muted">
              Update your personal and professional information
            </p>
          </div>

          <div className="glass rounded-2xl border border-line p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="w-20 h-20 rounded-xl object-cover border-3 border-white"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-accent/10 flex items-center justify-center">
                      <User size={32} className="text-accent" />
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-semibold">{profile.full_name || user.full_name}</h2>
                  <p className="text-muted">{user.role}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  value={profile.full_name || ''}
                  onChange={(e) => updateField('full_name', e.target.value)}
                  className="input w-full"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={profile.email || user.email || ''}
                  readOnly
                  className="input w-full bg-card/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <input
                  type="tel"
                  value={profile.phone || ''}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="input w-full"
                  placeholder="Your phone number"
                />
              </div>

              {isProfessional && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input
                      type="text"
                      value={profile.city || ''}
                      onChange={(e) => updateField('city', e.target.value)}
                      className="input w-full"
                      placeholder="Your city"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Headline</label>
                    <input
                      type="text"
                      value={profile.headline || ''}
                      onChange={(e) => updateField('headline', e.target.value)}
                      className="input w-full"
                      placeholder="Your professional headline (e.g., 'Commercial Photographer')"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Bio</label>
                    <textarea
                      value={profile.bio || ''}
                      onChange={(e) => updateField('bio', e.target.value)}
                      className="input w-full min-h-32"
                      rows={4}
                      placeholder="Tell clients about your experience, style, and expertise"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Years of Experience</label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={profile.years_experience || 0}
                      onChange={(e) => updateField('years_experience', parseInt(e.target.value) || 0)}
                      className="input w-full"
                      placeholder="Number of years"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <button
                onClick={() => navigate('/dashboard')}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary px-6"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Save size={18} className="mr-2" />
                    Save Profile
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}