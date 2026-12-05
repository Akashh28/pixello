import { Link } from 'react-router-dom';
import SafeImage from '../ui/SafeImage';

export default function BecomePro() {
  return (
    <section className="container-x py-16">
      <div className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-2">
        <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
          <h2 className="text-3xl font-bold">Turn your craft into bookings</h2>
          <p className="text-muted">Create a profile, upload your portfolio, set your own prices and get requests from customers and businesses near you.</p>
          <div><Link to="/register?role=professional" className="btn-primary">Become a professional</Link></div>
        </div>
        <SafeImage src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1000&q=70"
          alt="A photographer at work" className="h-64 w-full object-cover md:h-full" />
      </div>
    </section>
  );
}
