import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { cities } from '../../services/placeholderData';
import SectionHeader from './SectionHeader';

export default function LocationExplorer() {
  return (
    <section className="container-x py-12">
      <SectionHeader title="Explore by city" subtitle="Find creatives close to your event or shoot location." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cities.map((c) => (
          <Link key={c.name} to={`/explore?location=${encodeURIComponent(c.name)}`}
            className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-soft">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/10 text-accent"><MapPin size={18} /></span>
            <span><span className="block text-sm font-semibold">{c.name}</span><span className="text-xs text-muted">{c.count} professionals</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
