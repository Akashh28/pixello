import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, CalendarDays, Briefcase } from 'lucide-react';

export default function SearchBar() {
  const navigate = useNavigate();
  const [service, setService] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (service.trim()) params.set('service', service.trim());
    if (location.trim()) params.set('location', location.trim());
    if (date) params.set('date', date);
    navigate(`/explore?${params.toString()}`);
  };

  const field = 'flex flex-1 items-center gap-3 px-5 py-3 text-left';
  const input = 'w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted';

  return (
    <form onSubmit={submit} role="search" aria-label="Find a creative professional"
      className="mx-auto w-full max-w-3xl rounded-full border border-line bg-bg p-2 shadow-lift">
      {/* Mobile: one simplified field */}
      <div className="flex items-center gap-2 sm:hidden">
        <label className="flex flex-1 items-center gap-3 px-4">
          <Search size={18} className="text-muted" />
          <span className="sr-only">Search creatives</span>
          <input value={service} onChange={(e) => setService(e.target.value)} placeholder="Search photographers, editors…" className={input} />
        </label>
        <button type="submit" className="btn-primary !px-4" aria-label="Search"><Search size={18} /></button>
      </div>

      {/* Desktop: service / location / date */}
      <div className="hidden items-center divide-x divide-line sm:flex">
        <label className={field}>
          <Briefcase size={18} className="text-muted" />
          <span className="w-full"><span className="block text-xs font-semibold">Service</span>
            <input value={service} onChange={(e) => setService(e.target.value)} placeholder="Photographer, editor…" className={input} /></span>
        </label>
        <label className={field}>
          <MapPin size={18} className="text-muted" />
          <span className="w-full"><span className="block text-xs font-semibold">Location</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or area" className={input} /></span>
        </label>
        <label className={field}>
          <CalendarDays size={18} className="text-muted" />
          <span className="w-full"><span className="block text-xs font-semibold">Date</span>
            <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={(e) => setDate(e.target.value)} className={input} /></span>
        </label>
        <button type="submit" className="btn-primary ml-2 !px-6"><Search size={16} />Search</button>
      </div>
    </form>
  );
}
