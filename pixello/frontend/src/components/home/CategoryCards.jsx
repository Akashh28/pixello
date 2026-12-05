import { Link } from 'react-router-dom';
import { categories } from '../../services/placeholderData';
import SafeImage from '../ui/SafeImage';
import SectionHeader from './SectionHeader';

export default function CategoryCards() {
  return (
    <section className="container-x py-12">
      <SectionHeader title="Browse by category" subtitle="Every kind of creative work, in one place." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} to={`/explore?category=${c.slug}`}
            className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-card sm:aspect-[4/3]">
            <SafeImage src={c.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <h3 className="absolute bottom-4 left-5 text-lg font-bold text-white sm:text-xl">{c.name}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
