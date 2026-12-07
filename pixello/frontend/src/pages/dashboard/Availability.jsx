import { useEffect, useState } from 'react';
import { CalendarDays, Clock3, Plus, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SectionHeader from '../../components/home/SectionHeader';

const today = new Date().toISOString().slice(0, 10);

const formatDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const formatTime = (value) => value?.slice(0, 5) || '';

export default function Availability() {
  const { notify } = useToast();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    available_date: today,
    start_time: '09:00',
    end_time: '18:00',
    is_available: true,
  });

  const fetchAvailability = async () => {
    try {
      const response = await api.get('/availability/my');
      setSlots(response.data.data?.availability || []);
    } catch (error) {
      notify(error.response?.data?.message || 'Could not load availability.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post('/availability', form);
      notify('Availability saved.', 'success');
      setForm((current) => ({ ...current, available_date: today }));
      await fetchAvailability();
    } catch (error) {
      notify(error.response?.data?.message || 'Could not save availability.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleSlot = async (slot) => {
    try {
      await api.patch(`/availability/${slot.id}`, { is_available: !Boolean(slot.is_available) });
      await fetchAvailability();
      notify(slot.is_available ? 'Time marked unavailable.' : 'Time opened for bookings.', 'success');
    } catch (error) {
      notify(error.response?.data?.message || 'Could not update this time.', 'error');
    }
  };

  const deleteSlot = async (slotId) => {
    if (!window.confirm('Delete this availability entry?')) return;
    try {
      await api.delete(`/availability/${slotId}`);
      setSlots((current) => current.filter((slot) => slot.id !== slotId));
      notify('Availability entry deleted.', 'success');
    } catch (error) {
      notify(error.response?.data?.message || 'Could not delete this entry.', 'error');
    }
  };

  return (
    <div className="pt-28 min-h-screen">
      <section className="container-x py-10">
        <div className="max-w-5xl mx-auto">
          <SectionHeader title="Manage Availability" />
          <p className="text-muted mb-8">Set the dates and hours when customers can request your services. Dates without a custom schedule use the default 9:00 AM–6:00 PM window.</p>

          <form onSubmit={handleSubmit} className="glass rounded-2xl border border-line p-5 md:p-6 mb-8">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Plus size={18} className="text-accent" /> Add availability
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="text-sm text-muted">
                Date
                <input
                  type="date"
                  min={today}
                  required
                  value={form.available_date}
                  onChange={(event) => setForm({ ...form, available_date: event.target.value })}
                  className="input mt-2 w-full"
                />
              </label>
              <label className="text-sm text-muted">
                Start time
                <input
                  type="time"
                  required
                  value={form.start_time}
                  onChange={(event) => setForm({ ...form, start_time: event.target.value })}
                  className="input mt-2 w-full"
                />
              </label>
              <label className="text-sm text-muted">
                End time
                <input
                  type="time"
                  required
                  value={form.end_time}
                  onChange={(event) => setForm({ ...form, end_time: event.target.value })}
                  className="input mt-2 w-full"
                />
              </label>
              <div className="flex items-end">
                <button type="submit" disabled={saving} className="btn-primary w-full">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  {saving ? 'Saving...' : 'Add time'}
                </button>
              </div>
            </div>
          </form>

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">Your schedule</h2>
            <span className="text-sm text-muted">{slots.length} entries</span>
          </div>

          {loading ? (
            <div className="glass rounded-2xl border border-line p-8 text-center text-muted">
              <Loader2 className="animate-spin mx-auto mb-2" /> Loading availability...
            </div>
          ) : slots.length === 0 ? (
            <div className="glass rounded-2xl border border-line p-10 text-center">
              <CalendarDays size={32} className="mx-auto mb-3 text-accent" />
              <h3 className="font-semibold mb-1">No custom availability yet</h3>
              <p className="text-sm text-muted">Add dates and working hours above. Until then, hourly booking requests use the default 9 AM–6 PM window.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {slots.map((slot) => (
                <article key={slot.id} className="glass rounded-2xl border border-line p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold">{formatDate(slot.available_date)}</div>
                    <div className="text-sm text-muted flex items-center gap-2 mt-1">
                      <Clock3 size={14} /> {formatTime(slot.start_time)} – {formatTime(slot.end_time)}
                    </div>
                  </div>
                  <span className={`text-xs rounded-full px-3 py-1 border ${slot.is_available ? 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' : 'text-red-300 border-red-500/30 bg-red-500/10'}`}>
                    {slot.is_available ? 'Open for bookings' : 'Unavailable'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => toggleSlot(slot)} className="btn-ghost px-3 py-2" aria-label={slot.is_available ? 'Mark unavailable' : 'Open for bookings'}>
                      {slot.is_available ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    </button>
                    <button type="button" onClick={() => deleteSlot(slot.id)} className="btn-ghost px-3 py-2 text-red-300" aria-label="Delete availability">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
