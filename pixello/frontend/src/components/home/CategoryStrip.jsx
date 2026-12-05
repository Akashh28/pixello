import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { categories } from '../../services/placeholderData';

export default function CategoryStrip() {
  return (
    <div className="sticky top-[76px] z-30 border-b border-line bg-bg/90 backdrop-blur">
      <nav aria-label="Categories" className="container-x no-scrollbar flex gap-8 overflow-x-auto py-4">
        {categories.map((c) => {
          const Icon = Icons[c.icon] ?? Icons.Image;
          return (
            <Link key={c.slug} to={`/explore?category=${c.slug}`}
              className="group flex shrink-0 flex-col items-center gap-1.5 border-b-2 border-transparent pb-2 text-muted transition hover:border-accent hover:text-ink">
              <Icon size={24} />
              <span className="text-xs font-medium">{c.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
