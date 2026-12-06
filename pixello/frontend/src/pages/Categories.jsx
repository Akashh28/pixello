
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import {
  Camera,
  Video,
  Clapperboard,
  PenTool,
  Smartphone,
  PartyPopper,
  Film,
} from 'lucide-react';

import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { CardSkeleton } from '../components/ui/Skeleton';
import SectionHeader from '../components/home/SectionHeader';

// Icon mapping
const iconMap = {
  Camera,
  Video,
  Clapperboard,
  PenTool,
  Smartphone,
  PartyPopper,
  Film,
};

// Static category data
const categoryData = [
  {
    slug: 'photographers',
    name: 'Photographers',
    icon: Camera,
    description: 'Capture moments and stories through photography',
    count: 310,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'videographers',
    name: 'Videographers',
    icon: Video,
    description: 'Create cinematic videos and motion content',
    count: 240,
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'video-editors',
    name: 'Video Editors',
    icon: Clapperboard,
    description: 'Transform raw footage into polished stories',
    count: 180,
    image: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'graphic-designers',
    name: 'Graphic Designers',
    icon: PenTool,
    description: 'Create visual identities and designs',
    count: 220,
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'content-creators',
    name: 'Content Creators',
    icon: Smartphone,
    description: 'Build engaging digital content',
    count: 150,
    image: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'event-filmmakers',
    name: 'Event Filmmakers',
    icon: PartyPopper,
    description: 'Document special moments and events',
    count: 95,
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'animators',
    name: 'Animators',
    icon: Film,
    description: 'Bring ideas to life with animation',
    count: 80,
    image: 'https://images.unsplash.com/photo-1594796642885-b1c5c1b6a5f8?auto=format&fit=crop&w=900&q=70',
  },
  {
    slug: 'illustrators',
    name: 'Illustrators',
    icon: PenTool,
    description: 'Create custom artwork and illustrations',
    count: 70,
    image: 'https://images.unsplash.com/photo-1542744094-246c8f5c3a9f?auto=format&fit=crop&w=900&q=70',
  },
];

// Resolve API or static category icons safely
const getCategoryIcon = (icon) => {
  if (!icon) return Camera;

  if (typeof icon === 'string') {
    const matchedIcon = Object.keys(iconMap).find(
      (key) => key.toLowerCase() === icon.toLowerCase()
    );

    return matchedIcon ? iconMap[matchedIcon] : Camera;
  }

  if (typeof icon === 'function' || typeof icon === 'object') {
    return icon;
  }

  return Camera;
};

export default function Categories() {
  const { notify } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');

        const data = response?.data?.data;
        const apiCategories = data?.categories;

        if (isMounted) {
          if (Array.isArray(apiCategories)) {
            setCategories(
              apiCategories.map((category) => ({
                ...category,
                icon: getCategoryIcon(category.icon),
                count: Number(category.count) || 0,
                image:
                  category.image ||
                  category.imageUrl ||
                  category.thumbnail ||
                  '',
              }))
            );
          } else {
            setCategories(categoryData);
          }
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);

        if (isMounted) {
          setCategories(categoryData);
          notify('Failed to load categories. Showing default categories.', 'error');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, [notify]);

  return (
    <div className="pt-28 min-h-screen">

      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-accent/5 to-transparent py-16 lg:py-24">
        <div className="container-x text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <h1 className="text-4xl lg:text-5xl font-bold mb-4">
              Explore creative categories
            </h1>

            <p className="text-lg text-muted">
              Find the right creative professional for your project across
              8+ specialized categories
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container-x py-12">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >

          {loading ? (

            // Loading Skeletons
            Array.from({ length: 8 }, (_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl border border-line overflow-hidden shadow-soft"
              >
                <CardSkeleton />
              </motion.div>
            ))

          ) : categories.length === 0 ? (

            // Empty State
            <div className="col-span-full text-center py-16">
              <Camera size={40} className="mx-auto mb-4 text-muted" />

              <p className="text-muted">
                No categories available
              </p>
            </div>

          ) : (

            // Category Cards
            categories.map((category, index) => {
              const Icon = getCategoryIcon(category.icon);

              return (
                <motion.article
                  key={category.slug || category.name || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="glass rounded-2xl border border-line overflow-hidden shadow-soft group cursor-pointer"
                >
                  <Link
                    to={`/explore?service=${encodeURIComponent(
                      category.slug ||
                      category.name?.toLowerCase() ||
                      ''
                    )}`}
                  >

                    {/* Category Image */}
                    <div className="relative aspect-[4/3] overflow-hidden">

                      <img
                        src={category.image || categoryData[index % categoryData.length].image}
                        alt={category.name || 'Creative category'}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                      {/* Category Information */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">

                        <div className="flex items-center gap-2 text-white mb-1">

                          <Icon
                            size={18}
                            className="text-accent"
                          />

                          <span className="text-sm font-semibold">
                            {category.name}
                          </span>

                        </div>

                        <p className="text-white/80 text-sm line-clamp-1">
                          {category.description}
                        </p>

                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="p-4 border-t border-line/50">

                      <div className="flex items-center justify-between">

                        <span className="text-sm font-medium text-accent">
                          {category.count || 0}{' '}
                          {(category.count || 0) === 1
                            ? 'professional'
                            : 'professionals'}
                        </span>

                        <span className="text-sm text-muted hidden sm:block">
                          View all →
                        </span>

                      </div>
                    </div>

                  </Link>
                </motion.article>
              );
            })

          )}

        </motion.div>

        {/* Why Choose Us Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20"
        >

          <SectionHeader
            title="Why book through PIXELLO?"
            subtitle="We make finding and hiring creative professionals simple and secure"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-8">

            {[
              {
                icon: 'Shield',
                title: 'Verified Professionals',
                desc: 'Every pro is vetted and verified before they can accept bookings',
              },
              {
                icon: 'CreditCard',
                title: 'Secure Payments',
                desc: 'Payments held in escrow until work is delivered to your satisfaction',
              },
              {
                icon: 'MessageSquare',
                title: 'Direct Communication',
                desc: 'Chat directly with professionals before and during your project',
              },
              {
                icon: 'Star',
                title: 'Real Reviews',
                desc: 'Authentic reviews from verified clients help you make informed decisions',
              },
            ].map((item, index) => (

              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft text-center"
              >

                <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">

                  {item.icon === 'Shield' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  )}

                  {item.icon === 'CreditCard' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                      <line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                  )}

                  {item.icon === 'MessageSquare' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  )}

                  {item.icon === 'Star' && (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  )}

                </div>

                <h3 className="font-semibold mb-2">
                  {item.title}
                </h3>

                <p className="text-sm text-muted">
                  {item.desc}
                </p>

              </motion.div>
            ))}

          </div>

        </motion.section>

      </section>
    </div>
  );
}
