import { Link } from 'react-router-dom';
import Logo from '../components/ui/Logo';

const cols = [
  { title: 'Explore', links: [['Find professionals', '/explore'], ['Categories', '/categories'], ['How it works', '/about']] },
  { title: 'For creatives', links: [['Become a professional', '/register?role=professional'], ['Business accounts', '/register?role=business']] },
  { title: 'Company', links: [['About', '/about'], ['Help centre', '/about'], ['Terms & privacy', '/about']] },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-card">
      <div className="container-x grid gap-10 py-12 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Where Creativity Meets Opportunity.</p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="mb-3 text-sm font-semibold">{c.title}</h3>
            <ul className="space-y-2 text-sm text-muted">
              {c.links.map(([label, to]) => <li key={label}><Link to={to} className="hover:text-ink">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">© {new Date().getFullYear()} PIXELLO. All rights reserved.</div>
    </footer>
  );
}
