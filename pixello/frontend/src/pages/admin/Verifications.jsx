import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Shield, AlertCircle, Search, Clock, UserCheck, UserX, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const statusColors = {
  pending: 'bg-amber-500',
  approved: 'bg-emerald-500',
  rejected: 'bg-red-500',
};

export default function AdminVerifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchVerifications();
  }, [user, filter, search]);

  const fetchVerifications = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/verifications', {
        params: { status: filter !== 'all' ? filter : undefined, search }
      });
      const records = response.data.data?.verifications || [];
      setVerifications(records.map((record) => ({
        ...record,
        user: { full_name: record.full_name, email: record.email },
        message: record.message || record.notes || '',
        documents: record.document_url ? [{
          url: record.document_url,
          name: 'Verification document',
        }] : [],
      })));
    } catch (error) {
      notify('Failed to load verifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (verificationId, decision) => {
    try {
      await api.patch(`/admin/verifications/${verificationId}`, {
        status: decision
      });
      setVerifications(verifications.map(v =>
        v.id === verificationId ? { ...v, status: decision } : v
      ));
      notify(`Verification ${decision === 'approved' ? 'approved' : 'rejected'} successfully`, 'success');
    } catch (error) {
      notify('Failed to update verification', 'error');
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  const stats = verifications.reduce((acc, v) => {
    acc[v.status] = (acc[v.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <SectionHeader title="Verification Management" />

          <div className="glass rounded-2xl border border-line p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative sm:w-64">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input w-full pl-10"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {['all', 'pending', 'approved', 'rejected'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-3 py-1 text-sm rounded-lg transition ${
                      filter === status
                        ? 'bg-accent text-white'
                        : 'bg-card border border-line text-muted hover:bg-card/50'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
            {[
              { label: 'Total Requests', value: verifications.length, count: verifications.length, icon: Shield },
              { label: 'Pending', value: stats.pending || 0, icon: Clock },
              { label: 'Approved', value: stats.approved || 0, icon: UserCheck },
              { label: 'Rejected', value: stats.rejected || 0, icon: UserX },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass rounded-2xl border border-line p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent">
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="text-xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {loading ? (
            <div className="glass rounded-2xl border border-line p-6">
              {[1, 2, 3, 4].map((n) => (
                <motion.div
                  key={n}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: n * 0.1 }}
                  className="animate-pulse"
                >
                  <div className="glass rounded-xl border border-line p-4 mb-3">
                    <div className="h-5 bg-line rounded mb-2" />
                    <div className="h-4 bg-line rounded w-1/2" />
                  </div>
                </motion.div>
              ))}
            </div>
          ) : verifications.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <Shield size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">No verification requests</h3>
              <p className="text-muted">
                {filter === 'pending' ? 'No pending verifications to review' : 'All verifications have been processed'}
              </p>
            </div>
          ) : (
            <AnimatePresence>
              {verifications.map((verification, index) => (
                <motion.div
                  key={verification.id}
                  initial={{ opacity: 0, y: 20, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass rounded-2xl border border-line p-4 mb-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                        {verification.user?.full_name?.[0]?.toUpperCase() ?? <Shield size={20} />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{verification.user?.full_name}</h3>
                        <p className="text-sm text-muted flex items-center gap-1">
                          <Mail size={14} />
                          {verification.user?.email}
                        </p>
                        <p className="text-sm mt-1">{verification.message || 'No message provided'}</p>
                        {verification.documents && verification.documents.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-muted">Documents attached:</p>
                            <div className="flex gap-2 mt-1">
                              {verification.documents.map((doc, i) => (
                                <a key={i} href={doc.url} target="_blank" className="text-xs text-accent hover:underline">
                                  {doc.name || `Document ${i + 1}`}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {verification.status !== 'approved' && verification.status !== 'rejected' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDecision(verification.id, 'approved')}
                          className="p-2 rounded-lg bg-emerald-100 text-emerald-600 hover:bg-emerald-200"
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => handleDecision(verification.id, 'rejected')}
                          className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </motion.div>
      </section>
    </div>
  );
}