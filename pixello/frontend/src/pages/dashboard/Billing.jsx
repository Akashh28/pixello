import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, CreditCard, Calendar, History, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function Billing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [billing, setBilling] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'business') {
      navigate('/dashboard');
      return;
    }
    fetchBillingInfo();
  }, [user]);

  const fetchBillingInfo = async () => {
    try {
      const response = await api.get('/billing');
      setBilling(response.data.data || {});
    } catch (error) {
      notify('Failed to load billing info', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCredit = () => {
    // Open payment modal or redirect to payment page
    notify('Payment page coming soon', 'info');
  };

  if (!user || user.role !== 'business') {
    return null;
  }

  const stats = billing.stats || {
    total_spent: 0,
    current_plan: 'Basic',
    next_billing_date: null,
    invoice_count: 0,
  };

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <SectionHeader title="Billing & Payments" />

          {loading ? (
            <div className="glass rounded-2xl border border-line p-6">
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: n * 0.1 }}
                    className="animate-pulse"
                  >
                    <div className="glass rounded-2xl border border-line p-4">
                      <div className="h-5 bg-line rounded mb-2" />
                      <div className="h-4 bg-line rounded w-1/2" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Current Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft"
              >
                <h2 className="text-xl font-semibold mb-4">Current Plan</h2>
                <div className="glass rounded-xl border border-line p-4 mb-4">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h3 className="font-bold text-lg">{stats.current_plan || 'Free'}</h3>
                      <p className="text-muted text-sm">
                        {stats.billing_cycle || 'Monthly'} billing
                      </p>
                    </div>
                    <span className="text-2xl font-bold text-accent">
                      {formatCurrency(stats.plan_price || 0)}/mo
                    </span>
                  </div>
                  {stats.next_billing_date && (
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <Calendar size={14} />
                      Next billing: {new Date(stats.next_billing_date).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleAddCredit}
                  className="btn-primary w-full"
                >
                  <CreditCard size={20} className="mr-2" />
                  Add Credit
                </button>
              </motion.div>

              {/* Usage Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft"
              >
                <h2 className="text-xl font-semibold mb-4">Usage Summary</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 glass rounded-xl border border-line">
                    <DollarSign size={28} className="mx-auto mb-2 text-emerald-500" />
                    <p className="text-2xl font-bold mb-1">{formatCurrency(stats.total_spent || 0)}</p>
                    <p className="text-sm text-muted">Total Spent</p>
                  </div>
                  <div className="text-center p-4 glass rounded-xl border border-line">
                    <History size={28} className="mx-auto mb-2 text-accent" />
                    <p className="text-2xl font-bold mb-1">{stats.invoice_count || 0}</p>
                    <p className="text-sm text-muted">Invoices</p>
                  </div>
                </div>
              </motion.div>

              {/* Payment Method */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-2 glass rounded-2xl border border-line p-6 shadow-soft"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Payment Methods</h2>
                  <Link to="/billing/add-payment" className="btn-ghost text-sm">
                    Add Payment Method
                  </Link>
                </div>
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-pulse">
                      <div className="h-4 bg-line rounded w-1/3 mx-auto mb-4" />
                      <div className="h-10 bg-line rounded" />
                    </div>
                  </div>
                ) : (
                  <div className="glass rounded-xl border border-line p-4">
                    <p className="text-muted">No payment methods on file</p>
                  </div>
                )}
              </motion.div>

              {/* Invoices */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="lg:col-span-2 glass rounded-2xl border border-line p-6 shadow-soft"
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Recent Invoices</h2>
                  <Link to="/billing/invoices" className="text-sm text-accent hover:underline">
                    View All
                  </Link>
                </div>
                <div className="glass rounded-xl border border-line p-4">
                  <p className="text-muted text-center py-8">No invoices yet</p>
                </div>
              </motion.div>
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}