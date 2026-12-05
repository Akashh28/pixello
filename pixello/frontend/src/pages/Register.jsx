import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'customer',
    terms: false,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.full_name.trim()) newErrors.full_name = 'Full name is required';
    else if (formData.full_name.trim().length < 2) newErrors.full_name = 'Name must be at least 2 characters';
    else if (formData.full_name.trim().length > 120) newErrors.full_name = 'Name must be less than 120 characters';

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.phone && !/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(formData.phone)) {
      newErrors.phone = 'Invalid phone number format';
    }

    if (!formData.terms) newErrors.terms = 'You must accept the terms and conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        full_name: formData.full_name.trim(),
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        role: formData.role,
      });

      const user = response.data.data.user;
      const tokens = { access: response.data.token, refresh: response.data.token_refresh };
      localStorage.setItem('pixello-token', tokens.access);
      localStorage.setItem('pixello-refresh', tokens.refresh);

      notify('Account created successfully! Welcome to PIXELLO.', 'success');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      notify(message, 'error');
      if (error.response?.data?.errors) {
        setErrors(Object.fromEntries(
          error.response.data.errors.map((err) => [err.field, err.message])
        ));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  return (
    <section className="container-x grid min-h-[90vh] place-items-center pt-28 px-4 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-muted">Join PIXELLO and start booking creative professionals</p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-3xl border border-line p-8 shadow-lift" noValidate>
          <div className="space-y-5">
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium mb-1.5">
                Full name
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                value={formData.full_name}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm transition ${
                  errors.full_name ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-accent'
                } bg-bg focus:outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="John Doe"
                autoComplete="name"
                disabled={loading}
              />
              {errors.full_name && <p className="mt-1 text-sm text-red-500">{errors.full_name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1.5">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm transition ${
                  errors.email ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-accent'
                } bg-bg focus:outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="you@example.com"
                autoComplete="email"
                disabled={loading}
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1.5">
                Phone number (optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm transition ${
                  errors.phone ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-accent'
                } bg-bg focus:outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="+91 98765 43210"
                autoComplete="tel"
                disabled={loading}
              />
              {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">I want to</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'customer', label: 'Hire', icon: 'Search', desc: 'Find creatives' },
                  { value: 'professional', label: 'Offer services', icon: 'Briefcase', desc: 'Get booked' },
                  { value: 'business', label: 'Manage team', icon: 'Users', desc: 'Scale projects' },
                ].map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, role: role.value }))}
                    className={`relative rounded-2xl border p-4 text-left transition ${
                      formData.role === role.value
                        ? 'border-accent bg-accent/5'
                        : 'border-line hover:border-accent/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-card">
                        {role.icon === 'Search' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                          </svg>
                        )}
                        {role.icon === 'Briefcase' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                          </svg>
                        )}
                        {role.icon === 'Users' && (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{role.label}</p>
                        <p className="text-xs text-muted">{role.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-4 py-3 text-sm transition pr-12 ${
                    errors.password ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-accent'
                  } bg-bg focus:outline-none focus:ring-2 focus:ring-accent/20`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1.5">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm transition ${
                  errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-line focus:border-accent'
                } bg-bg focus:outline-none focus:ring-2 focus:ring-accent/20`}
                placeholder="••••••••"
                autoComplete="new-password"
                disabled={loading}
              />
              {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>

            <div>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  name="terms"
                  type="checkbox"
                  checked={formData.terms}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 rounded border-line text-accent focus:ring-accent"
                />
                <span className="text-sm text-muted">
                  I agree to the{' '}
                  <Link to="/terms" className="text-accent hover:underline">Terms of Service</Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-accent hover:underline">Privacy Policy</Link>
                </span>
              </label>
              {errors.terms && <p className="mt-1 text-sm text-red-500">{errors.terms}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={18} className="animate-spin" />
                  Creating account…
                </span>
              ) : (
                'Create account'
              )}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </section>
  );
}