import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, LayoutDashboard, LogOut, Settings, Star } from 'lucide-react';

// Rendered only when a user object exists. Phase 2 passes the logged-in user from AuthContext.
export default function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
        className="grid h-10 w-10 place-items-center rounded-full bg-accent text-sm font-bold text-white">
        {user.full_name?.[0]?.toUpperCase() ?? <User size={16} />}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 rounded-2xl border border-line bg-bg p-2 shadow-lift">
          <Link role="menuitem" to="/dashboard" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-card"><LayoutDashboard size={16} />Dashboard</Link>
          <Link role="menuitem" to="/favorites" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-card"><Star size={16} />Favorites</Link>
          <Link role="menuitem" to="/dashboard/profile" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-card"><Settings size={16} />Profile</Link>
          <button role="menuitem" onClick={onLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-card"><LogOut size={16} />Log out</button>
        </div>
      )}
    </div>
  );
}
