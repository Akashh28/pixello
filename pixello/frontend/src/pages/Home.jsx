import Hero from '../components/home/Hero';
import CategoryStrip from '../components/home/CategoryStrip';
import FeaturedProfessionals from '../components/home/FeaturedProfessionals';
import CategoryCards from '../components/home/CategoryCards';
import LocationExplorer from '../components/home/LocationExplorer';
import HowItWorks from '../components/home/HowItWorks';
import BecomePro from '../components/home/BecomePro';
import Testimonials from '../components/home/Testimonials';

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryStrip />
      <FeaturedProfessionals title="Featured creative professionals" subtitle="Verified talent with strong reviews." from={0} count={4} />
      <CategoryCards />
      <FeaturedProfessionals title="Trending portfolios" subtitle="Most viewed work this week." from={4} count={4} />
      <LocationExplorer />
      <HowItWorks />
      <BecomePro />
      <Testimonials />
    </>
  );
}
