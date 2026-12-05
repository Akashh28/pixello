import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Search, Filter, UserCheck, UserX, Mail } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const roleColors = {
  admin: 'bg-purple-500',
  business: 'bg-purple-500',
  professional: 'bg-blue-500',
  customer: 'bg-emerald-500',
};

export default function AdminUsers() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users');
      setUsersList(response.data.data?.users || response.data.users || []);
    } catch (error) {
      notify('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await api.patch(`/admin/users/${userId}`, { is_active: !currentStatus });
      setUsersList(usersList.map(u =>
        u.id === userId ? { ...u, is_active: !currentStatus } : u
      ));
      notify(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 'success');
    } catch (error) {
      notify('Failed to update user status', 'error');
    }
  };

  const filteredUsers = usersList.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (!user || user.role !== 'admin') {
    return null;
  }

  const roleCounts = usersList.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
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
          <SectionHeader title="User Management" />

          <div className="glass rounded-2xl border border-line p-4 mb-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input w-full pl-10"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
            {[
              { label: 'Total Users', value: usersList.length, count: usersList.length },
              { label: 'Professionals', value: roleCounts.professional || 0, icon: Shield },
              { label: 'Business', value: roleCounts.business || 0, icon: Users },
              { label: 'Customers', value: roleCounts.customer || 0, icon: UserCheck },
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
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">No users found</h3>
              <p className="text-muted">
                {search ? 'Try removing the search filter' : 'No users registered yet'}
              </p>
            </div>
          ) : (
            <div className="glass rounded-2xl border border-line overflow-hidden">
              <table className="w-full">
                <thead className="bg-card border-b border-line">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">User</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Role</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Joined</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u, index) => (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-line/50 hover:bg-card/50"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                            {u.full_name?.[0]?.toUpperCase() ?? <Users size={18} />}
                          </div>
                          <span className="font-medium">{u.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-muted" />
                          {u.email}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full text-white ${roleColors[u.role] || roleColors.customer}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full ${u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleStatus(u.id, u.is_active)}
                          className={`p-2 rounded-lg transition ${
                            u.is_active
                              ? 'bg-red-100 text-red-600 hover:bg-red-200'
                              : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
                          }`}
                        >
                          {u.is_active ? <UserX size={18} /> : <UserCheck size={18} />}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}