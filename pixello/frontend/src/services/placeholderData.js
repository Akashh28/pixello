// PHASE 1 ONLY: temporary display data so the homepage can be reviewed before the API exists.
// Phase 3 replaces every export here with calls to the backend (GET /api/professionals, /api/categories, ...).
const img = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;

export const heroSlides = [
  img('photo-1492691527719-9d1e07e534b4', 1800),
  img('photo-1516035069371-29a1b244cc32', 1800),
  img('photo-1574717024653-61fd2cf4d44d', 1800),
  img('photo-1522202176988-66273c2fd55f', 1800),
  img('photo-1542038784456-1ea8e935640e', 1800),
];

export const categories = [
  { slug: 'photographers', name: 'Photographers', icon: 'Camera', image: img('photo-1516035069371-29a1b244cc32') },
  { slug: 'videographers', name: 'Videographers', icon: 'Video', image: img('photo-1574717024653-61fd2cf4d44d') },
  { slug: 'video-editors', name: 'Video Editors', icon: 'Clapperboard', image: img('photo-1536240478700-b869070f9279') },
  { slug: 'graphic-designers', name: 'Graphic Designers', icon: 'PenTool', image: img('photo-1626785774573-4b799315345d') },
  { slug: 'content-creators', name: 'Content Creators', icon: 'Smartphone', image: img('photo-1611162617213-7d7a39e9b1d7') },
  { slug: 'event-filmmakers', name: 'Event Filmmakers', icon: 'PartyPopper', image: img('photo-1492684223066-81342ee5ff30') },
];

export const professionals = [
  { id: 1, name: 'Aarav Mehta', category: 'Photographer', city: 'Bengaluru', rating: 4.9, reviews: 128, price: 2500, verified: true, image: img('photo-1452587925148-ce544e77e70d') },
  { id: 2, name: 'Nisha Rao', category: 'Videographer', city: 'Mumbai', rating: 4.8, reviews: 94, price: 4000, verified: true, image: img('photo-1485846234645-a62644f84728') },
  { id: 3, name: 'Kabir Shah', category: 'Video Editor', city: 'Delhi', rating: 4.7, reviews: 61, price: 1800, verified: false, image: img('photo-1574717024653-61fd2cf4d44d') },
  { id: 4, name: 'Ishita Verma', category: 'Graphic Designer', city: 'Pune', rating: 5.0, reviews: 43, price: 1500, verified: true, image: img('photo-1626785774573-4b799315345d') },
  { id: 5, name: 'Rohan Iyer', category: 'Event Filmmaker', city: 'Hubballi', rating: 4.6, reviews: 37, price: 6000, verified: true, image: img('photo-1492684223066-81342ee5ff30') },
  { id: 6, name: 'Meera Nair', category: 'Content Creator', city: 'Chennai', rating: 4.8, reviews: 72, price: 2200, verified: true, image: img('photo-1611162617213-7d7a39e9b1d7') },
  { id: 7, name: 'Dev Patel', category: 'Photographer', city: 'Ahmedabad', rating: 4.7, reviews: 55, price: 2000, verified: false, image: img('photo-1519741497674-611481863552') },
  { id: 8, name: 'Sara Khan', category: 'Photographer', city: 'Hyderabad', rating: 4.9, reviews: 101, price: 3000, verified: true, image: img('photo-1511285560929-80b456fea0bc') },
];

export const cities = [
  { name: 'Bengaluru', count: 240 }, { name: 'Mumbai', count: 310 }, { name: 'Delhi', count: 280 },
  { name: 'Hyderabad', count: 150 }, { name: 'Pune', count: 120 }, { name: 'Chennai', count: 130 },
  { name: 'Hubballi', count: 38 }, { name: 'Kolkata', count: 95 },
];

export const testimonials = [
  { name: 'Ananya R.', role: 'Wedding client', text: 'I compared five photographers in ten minutes and booked one the same evening. The booking flow was clear from request to payment.' },
  { name: 'Studio Lumen', role: 'Business', text: 'We manage product shoots for three brands. Having every booking and conversation in one place saved us hours each week.' },
  { name: 'Farhan A.', role: 'Videographer', text: 'My calendar fills with relevant requests now, and the verified badge made new clients trust me faster.' },
];

export const steps = [
  { icon: 'Search', title: 'Find a professional', text: 'Search by service, city and date, then compare portfolios, prices and reviews.' },
  { icon: 'CalendarCheck', title: 'Request a booking', text: 'Pick a service and choose hourly, full-day or project pricing. The professional accepts or declines.' },
  { icon: 'CreditCard', title: 'Pay securely', text: 'Once accepted, pay to confirm your date. Payments are simulated in this version.' },
  { icon: 'Star', title: 'Review the work', text: 'After the job is complete, rate your experience to help the next customer.' },
];
