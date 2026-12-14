
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Camera,
  Briefcase,
  IndianRupee,
  ArrowLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SafeImage from '../components/ui/SafeImage';

export default function ProfileEdit() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    avatar_url: '',
    city: '',
    headline: '',
    bio: '',
    years_experience: 0,
    starting_price: 0,
    category_name: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isProfessional = user?.role === 'professional';

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    try {
      const response = await api.get('/users/profile');
      const data = response.data?.data || {};
      const userData = data.user || {};
      const professionalData = data.profile || {};

      setProfile({
        full_name: userData.full_name || user?.full_name || '',
        email: userData.email || user?.email || '',
        phone: userData.phone || user?.phone || '',
        avatar_url: userData.avatar_url || user?.avatar_url || '',
        city: professionalData.city || '',
        headline: professionalData.headline || '',
        bio: professionalData.bio || '',
        years_experience: professionalData.years_experience ?? 0,
        starting_price: professionalData.starting_price ?? 0,
        category_name: professionalData.category_name || '',
      });
    } catch (error) {
      notify(
        error.response?.data?.message || 'Failed to load profile',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify('Please select an image file', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify('Image must be smaller than 5MB', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);

    try {
      const response = await api.patch('/users/avatar', formData);
      const updatedUser = response.data?.data?.user;

      if (updatedUser?.avatar_url) {
        updateUser(updatedUser);

        setProfile((previous) => ({
          ...previous,
          avatar_url: updatedUser.avatar_url,
        }));
      }

      notify('Profile picture updated successfully', 'success');
    } catch (error) {
      notify(
        error.response?.data?.message || 'Failed to upload profile picture',
        'error'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!profile.full_name.trim()) {
      notify('Full name is required', 'error');
      return;
    }

    setSaving(true);

    try {
      // Update common user information.
      const userPayload = {
        full_name: profile.full_name.trim(),
      };

      if (profile.phone.trim()) {
        userPayload.phone = profile.phone.trim();
      }

      const userResponse = await api.patch('/users/profile', userPayload);
      const updatedUser = userResponse.data?.data?.user;

      if (updatedUser) {
        updateUser(updatedUser);
      }

      // Update professional information separately.
      if (isProfessional) {
        await api.patch('/professionals/profile', {
          city: profile.city.trim(),
          headline: profile.headline.trim(),
          bio: profile.bio.trim(),
          years_experience: Number(profile.years_experience),
          starting_price: Number(profile.starting_price),
        });
      }

      notify('Profile updated successfully', 'success');
      navigate('/dashboard');
    } catch (error) {
      notify(
        error.response?.data?.message || 'Failed to update profile',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="pt-28 min-h-screen container-x py-12">
        <div className="max-w-4xl mx-auto glass rounded-2xl p-8 animate-pulse">
          <div className="h-8 bg-line rounded w-1/3 mb-6" />
          <div className="h-24 bg-line rounded mb-6" />
          <div className="h-12 bg-line rounded mb-4" />
          <div className="h-12 bg-line rounded mb-4" />
          <div className="h-32 bg-line rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass rounded-2xl border border-line p-6 mb-8">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-muted hover:text-ink mb-5"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold mb-2">
              Edit {isProfessional ? 'Professional ' : ''}Profile
            </h1>

            <p className="text-muted">
              Manage your personal and professional information.
            </p>
          </div>

          <form onSubmit={handleSave}>
            {/* Profile picture */}
            <div className="glass rounded-2xl border border-line p-6 mb-6">
              <h2 className="text-lg font-semibold mb-5">
                Profile Picture
              </h2>

              <div className="flex items-center gap-5">
                {profile.avatar_url ? (
                  <SafeImage
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="w-24 h-24 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                    <User size={36} />
                  </div>
                )}

                <div>
                  <label className="btn-secondary inline-flex items-center gap-2 cursor-pointer">
                    <Camera size={18} />
                    {uploading ? 'Uploading...' : 'Change Picture'}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={uploading}
                      onChange={handleAvatarUpload}
                    />
                  </label>

                  <p className="text-xs text-muted mt-2">
                    JPG, PNG, WEBP or GIF. Maximum 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* Personal information */}
            <div className="glass rounded-2xl border border-line p-6 mb-6">
              <h2 className="text-lg font-semibold mb-6">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="text"
                      value={profile.full_name}
                      onChange={(e) =>
                        updateField('full_name', e.target.value)
                      }
                      className="input w-full pl-10"
                      placeholder="Your full name"
                      maxLength={120}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                      className="input w-full pl-10 bg-card/50 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Email cannot be changed here.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      type="tel"
                      value={profile.phone}
                      onChange={(e) =>
                        updateField('phone', e.target.value)
                      }
                      className="input w-full pl-10"
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

                {isProfessional && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      City
                    </label>
                    <div className="relative">
                      <MapPin
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                      <input
                        type="text"
                        value={profile.city}
                        onChange={(e) =>
                          updateField('city', e.target.value)
                        }
                        className="input w-full pl-10"
                        placeholder="Your city"
                        maxLength={80}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Professional information */}
            {isProfessional && (
              <div className="glass rounded-2xl border border-line p-6 mb-6">
                <div className="flex items-center gap-3 mb-6">
                  <Briefcase size={21} className="text-accent" />
                  <h2 className="text-lg font-semibold">
                    Professional Information
                  </h2>
                </div>

                {profile.category_name && (
                  <div className="mb-5">
                    <label className="block text-sm font-medium mb-2">
                      Professional Category
                    </label>
                    <input
                      type="text"
                      value={profile.category_name}
                      readOnly
                      className="input w-full bg-card/50 cursor-not-allowed"
                    />
                    <p className="text-xs text-muted mt-1">
                      Category is managed separately and cannot be changed here.
                    </p>
                  </div>
                )}

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Professional Headline
                    </label>
                    <input
                      type="text"
                      value={profile.headline}
                      onChange={(e) =>
                        updateField('headline', e.target.value)
                      }
                      className="input w-full"
                      placeholder="Example: Professional Photographer"
                      maxLength={150}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      About You / Bio
                    </label>
                    <textarea
                      value={profile.bio}
                      onChange={(e) =>
                        updateField('bio', e.target.value)
                      }
                      className="input w-full min-h-32"
                      rows={5}
                      placeholder="Describe your experience, skills, working style and services..."
                      maxLength={1000}
                    />
                    <p className="text-xs text-muted mt-1">
                      Maximum 1000 characters.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Years of Experience
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        step="1"
                        value={profile.years_experience}
                        onChange={(e) =>
                          updateField(
                            'years_experience',
                            e.target.value
                          )
                        }
                        className="input w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Starting Price (₹)
                      </label>
                      <div className="relative">
                        <IndianRupee
                          size={18}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                        />
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={profile.starting_price}
                          onChange={(e) =>
                            updateField(
                              'starting_price',
                              e.target.value
                            )
                          }
                          className="input w-full pl-10"
                          placeholder="Starting price"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save buttons */}
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mb-12">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-ghost px-6"
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || uploading}
                className="btn-primary px-6 inline-flex items-center justify-center gap-2"
              >
                {saving ? (
                  <>
                    <span className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </section>
    </div>
  );
}
