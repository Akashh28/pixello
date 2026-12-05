import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="PIXELLO home">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-accent font-heading text-lg font-extrabold text-white">P</span>
      <span className={`font-heading text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>PIXELLO</span>
    </Link>
  );
}
