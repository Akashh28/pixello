import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      onClick={toggleTheme}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
      className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:bg-card"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
