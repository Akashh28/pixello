import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { professionals } from '../../services/placeholderData';
import ProfessionalCard from './ProfessionalCard';
import SectionHeader from './SectionHeader';
import { CardSkeleton } from '../ui/Skeleton';

// `items` slice lets the same component power "Featured" and "Trending".
export default function FeaturedProfessionals({ title, subtitle, from = 0, count = 4 }) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    // Phase 3: replace with api.get('/professionals', { params: { featured: true } })
    const t = setTimeout(() => { setItems(professionals.slice(from, from + count)); setLoading(false); }, 600);
    return () => clearTimeout(t);
  }, [from, count]);

  return (
    <section className="container-x py-12">
      <SectionHeader title={title} subtitle={subtitle}
        action={<Link to="/explore" className="hidden text-sm font-semibold text-accent hover:underline sm:block">Show all</Link>} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)
          : items.length === 0 ? <p className="col-span-full text-muted">No professionals to show yet.</p>
          : items.map((p) => <ProfessionalCard key={p.id} pro={p} />)}
      </div>
    </section>
  );
}
