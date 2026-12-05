import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Mail, Shield, Crown, Edit, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';
import SafeImage from '../../components/ui/SafeImage';

export default function Team() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'business') {
      navigate('/dashboard');
      return;
    }
    fetchTeam();
  }, [user]);

  const fetchTeam = async () => {
    try {
      const response = await api.get('/team');
      setTeamMembers(response.data.data.members || []);
    } catch (error) {
      notify('Failed to load team', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (memberId) => {
    if (window.confirm('Are you sure you want to remove this team member?')) {
      try {
        await api.delete(`/team/${memberId}`);
        setTeamMembers(teamMembers.filter(m => m.id !== memberId));
        notify('Team member removed', 'success');
      } catch (error) {
        notify('Failed to remove team member', 'error');
      }
    }
  };

  if (!user || user.role !== 'business') {
    return null;
  }

  const roleConfig = {
    admin: { icon: Crown, color: 'bg-purple-500', label: 'Admin' },
    manager: { icon: Shield, color: 'bg-blue-500', label: 'Manager' },
    member: { icon: Users, color: 'bg-accent', label: 'Member' },
  };

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div className="flex justify-between items-center mb-8">
            <SectionHeader title="Team Management" />
            <Link
              to="/dashboard/team/invite"
              className="btn-primary px-4 py-2"
            >
              <Plus size={20} className="mr-2" />
              Invite Member
            </Link>
          </div>

          {loading ? (
            <div className="glass rounded-2xl border border-line p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4].map((n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: n * 0.1 }}
                    className="animate-pulse"
                  >
                    <div className="glass rounded-2xl border border-line p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-line rounded-full" />
                        <div className="flex-1">
                          <div className="h-5 bg-line rounded mb-2" />
                          <div className="h-4 bg-line rounded w-1/2" />
                        </div>
                      </div>
                      <div className="h-4 bg-line rounded w-full" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-line">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent/10 text-accent">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-2">No team members</h3>
              <p className="text-muted mb-4">
                Invite your team to collaborate on projects
              </p>
              <Link
                to="/dashboard/team/invite"
                className="btn-primary"
              >
                <Plus size={20} className="mr-2" />
                Invite Team Member
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((member, index) => {
                const roleConfigItem = roleConfig[member.role] || roleConfig.member;
                const Icon = roleConfigItem.icon;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass rounded-2xl border border-line p-4 shadow-soft"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative">
                        <SafeImage
                          src={member.avatar_url}
                          alt={member.full_name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{member.full_name}</h3>
                        <p className="text-sm text-muted">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${roleConfigItem.color}/10`}>
                        <Icon size={12} />
                        {roleConfigItem.label}
                      </span>
                      <span className="text-xs text-muted">Joined {new Date(member.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        to={`/dashboard/team/${member.id}/edit`}
                        className="btn-ghost flex-1 justify-center p-2 text-sm"
                      >
                        <Edit size={16} className="mr-1" />
                        Edit
                      </Link>
                      {member.id !== user.id && (
                        <button
                          onClick={() => handleRemove(member.id)}
                          className="btn-ghost flex-1 justify-center p-2 text-sm text-red-500"
                        >
                          <Trash2 size={16} className="mr-1" />
                          Remove
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </section>
    </div>
  );
}