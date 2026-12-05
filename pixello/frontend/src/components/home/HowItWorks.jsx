import * as Icons from 'lucide-react';
import { steps } from '../../services/placeholderData';
import SectionHeader from './SectionHeader';

export default function HowItWorks() {
  return (
    <section className="bg-card py-16">
      <div className="container-x">
        <SectionHeader title="How PIXELLO works" subtitle="From first search to finished work in four steps." />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = Icons[s.icon] ?? Icons.Circle;
            return (
              <li key={s.title} className="rounded-3xl border border-line bg-bg p-6">
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-white"><Icon size={22} /></span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
