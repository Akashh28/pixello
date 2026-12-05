import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { heroSlides } from '../../services/placeholderData';
import SearchBar from './SearchBar';

const INTERVAL_MS = 5000;

export default function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % heroSlides.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-neutral-900">
      <AnimatePresence>
        <motion.img
          key={index}
          src={heroSlides[index]}
          alt=""
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeInOut' }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />

      <div className="container-x relative z-10 pt-24 text-center">
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="font-heading text-5xl font-extrabold text-white sm:text-6xl lg:text-7xl">
          Find Your Creative.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }}
          className="mx-auto mt-4 max-w-xl text-base text-white/85 sm:text-lg">
          Discover talented professionals. Bring your ideas to life.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.24 }} className="mt-10">
          <SearchBar />
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2" role="tablist" aria-label="Background image">
        {heroSlides.map((_, i) => (
          <button key={i} onClick={() => setIndex(i)} aria-label={`Show image ${i + 1}`} aria-selected={i === index} role="tab"
            className={`h-1.5 rounded-full transition-all ${i === index ? 'w-8 bg-white' : 'w-3 bg-white/50'}`} />
        ))}
      </div>
    </section>
  );
}
