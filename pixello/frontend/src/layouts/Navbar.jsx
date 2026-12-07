import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../components/ui/Logo';
import ProfileMenu from '../components/ui/ProfileMenu';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/bookings', label: 'Bookings' },
  { to: '/messages', label: 'Messages' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-accent/20 hover:text-ink hover:-translate-y-0.5 ${isActive ? 'bg-accent/15 text-ink' : 'text-ink'}`;

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <nav aria-label="Main" className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full border border-line px-4 py-2 shadow-soft transition-all duration-300 hover:border-white/20 hover:shadow-lift">
        <Logo />
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>{l.label}</NavLink>)}
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <ProfileMenu user={user} onLogout={handleLogout} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </div>
          )}
          <button className="grid h-10 w-10 place-items-center rounded-full border border-line transition-all duration-300 hover:-rotate-6 hover:border-white/30 hover:bg-accent/30 lg:hidden"
            onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="glass mx-auto mt-2 max-w-6xl rounded-3xl border border-line p-3 shadow-lift animate-in fade-in slide-in-from-top-2 duration-300 lg:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 hover:bg-accent/20 hover:translate-x-1 ${isActive ? 'bg-accent/15 text-ink' : 'text-ink'}`}>{l.label}</NavLink>
          ))}
          {!user && (
            <div className="mt-2 flex gap-2 sm:hidden">
              <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost flex-1">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Sign up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
