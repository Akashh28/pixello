import { Star } from 'lucide-react';
import { testimonials } from '../../services/placeholderData';
import SectionHeader from './SectionHeader';

export default function Testimonials() {
  return (
    <section className="container-x py-12">
      <SectionHeader title="What people say" />
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t) => (
          <figure key={t.name} className="rounded-3xl border border-line bg-card p-6">
            <div className="mb-3 flex gap-0.5 text-accent" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} className="fill-current" />)}
            </div>
            <blockquote className="text-sm leading-relaxed">{t.text}</blockquote>
            <figcaption className="mt-4 text-sm"><span className="font-semibold">{t.name}</span> <span className="text-muted">· {t.role}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
