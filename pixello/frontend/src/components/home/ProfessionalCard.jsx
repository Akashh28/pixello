import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, Heart, MapPin, Star } from 'lucide-react';
import SafeImage from '../ui/SafeImage';
import { useToast } from '../../context/ToastContext';

export default function ProfessionalCard({ pro }) {
  const [fav, setFav] = useState(false);
  const { notify } = useToast();

  const toggleFav = () => {
    setFav((f) => !f);
    // Phase 3: POST/DELETE /api/favourites/:id (requires login)
    notify(fav ? 'Removed from favourites' : 'Saved to favourites', 'success');
  };

  return (
    <article className="group">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-card shadow-soft">
        <SafeImage src={pro.cover_image_url} alt={`Portfolio work by ${pro.name}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <motion.button whileTap={{ scale: 0.8 }} onClick={toggleFav} aria-pressed={fav}
          aria-label={fav ? `Remove ${pro.name} from favourites` : `Save ${pro.name} to favourites`}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/30 text-white backdrop-blur transition hover:bg-black/50">
          <Heart size={18} className={fav ? 'fill-accent text-accent' : ''} />
        </motion.button>
      </div>

      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1 truncate text-base font-semibold">
            {pro.name}
            {pro.verified && <BadgeCheck size={16} className="shrink-0 text-accent" aria-label="Verified professional" />}
          </h3>
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium">
            <Star size={14} className="fill-current" />{Number(pro?.rating_avg)?.toFixed(1)}
            <span className="font-normal text-muted">({pro.review_count})</span>
          </span>
        </div>
        <p className="text-sm text-muted">{pro.category}</p>
        <p className="flex items-center gap-1 text-sm text-muted"><MapPin size={14} />{pro.city}</p>
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm"><span className="font-semibold">From ₹{pro?.starting_price?.toLocaleString('en-IN')}</span> <span className="text-muted">/ hour</span></p>
          <Link to={`/professionals/${pro.id}`} className="text-sm font-semibold text-accent hover:underline">View profile</Link>
        </div>
      </div>
    </article>
  );
}
