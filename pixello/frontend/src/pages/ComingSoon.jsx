import { Link, useLocation } from 'react-router-dom';
import { Hammer } from 'lucide-react';

export default function ComingSoon() {
  const { pathname } = useLocation();
  return (
    <section className="container-x grid min-h-[70vh] place-items-center pt-28 text-center">
      <div>
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent"><Hammer size={26} /></span>
        <h1 className="text-3xl font-bold">This page is on the roadmap</h1>
        <p className="mt-2 text-muted"><code>{pathname}</code> will be built in a later phase.</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </section>
  );
}
