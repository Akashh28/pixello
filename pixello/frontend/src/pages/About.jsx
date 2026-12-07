
import { motion } from 'framer-motion';
import {
  Users, Target, Award, Heart, Zap, Shield,
  Globe, Lightbulb, Rocket, Code, Palette,
  Camera, Video, PenTool, Smartphone,
  PartyPopper, Film, Clapperboard,
  ArrowRight, Star, MessageSquare, CheckCircle,
} from 'lucide-react';
import SectionHeader from '../components/home/SectionHeader';
import { Link } from 'react-router-dom';

const values = [
  {
    icon: Heart,
    title: 'Creativity First',
    description: 'We believe every project deserves a unique creative touch. Our platform empowers professionals to showcase their artistic vision.',
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
  },
  {
    icon: Target,
    title: 'Quality Over Quantity',
    description: 'We curate top-tier creative professionals through rigorous verification, ensuring clients receive exceptional work every time.',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: Award,
    title: 'Fair & Transparent',
    description: 'Clear pricing, honest reviews, and secure payments. No hidden fees, no surprises—just straightforward creative collaborations.',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
  },
  {
    icon: Shield,
    title: 'Trust & Safety',
    description: 'Built-in protection with escrow payments, dispute resolution, and verified profiles. Your creative journey is secure with us.',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
  },
  {
    icon: Zap,
    title: 'Speed Meets Quality',
    description: 'Smart matching algorithms connect you with the right professional in minutes, not days. Fast without compromising excellence.',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    icon: Globe,
    title: 'Global Community',
    description: 'Connect with creative talent worldwide. Diversity drives innovation—work with professionals from different cultures and perspectives.',
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-500/10',
  },
];

const stats = [
  { value: '10K+', label: 'Creative Professionals', icon: Users },
  { value: '50K+', label: 'Projects Completed', icon: CheckCircle },
  { value: '98%', label: 'Client Satisfaction', icon: Star },
  { value: '150+', label: 'Countries Served', icon: Globe },
];

const team = [
  {
    name: 'K.Akash',
    role: 'Co-founder & CEO',
    bio: 'Former creative director at a global agency. Passionate about empowering creators worldwide.',
    icon: Rocket,
  },
  {
    name: 'Kiran Babu R',
    role: 'Co-founder & CTO',
    bio: 'Ex-Google engineer. Builds scalable platforms that put user experience first.',
    icon: Code,
  },
];

const categories = [
  { slug: 'photographers', label: 'Photographers', icon: Camera, count: '2,800+', color: 'text-emerald-500' },
  { slug: 'videographers', label: 'Videographers', icon: Video, count: '1,900+', color: 'text-blue-500' },
  { slug: 'video-editors', label: 'Video Editors', icon: Clapperboard, count: '1,500+', color: 'text-purple-500' },
  { slug: 'graphic-designers', label: 'Graphic Designers', icon: PenTool, count: '3,200+', color: 'text-pink-500' },
  { slug: 'content-creators', label: 'Content Creators', icon: Smartphone, count: '2,100+', color: 'text-amber-500' },
  { slug: 'event-filmmakers', label: 'Event Filmmakers', icon: PartyPopper, count: '1,200+', color: 'text-orange-500' },
  { slug: 'animators', label: 'Animators', icon: Film, count: '800+', color: 'text-cyan-500' },
  { slug: 'illustrators', label: 'Illustrators', icon: Palette, count: '1,100+', color: 'text-rose-500' },
];

const milestones = [
  { year: '2022', title: 'PIXELLO Founded', description: 'Started with a vision to democratize creative services', icon: Lightbulb },
  { year: '2023', title: '1,000 Professionals', description: 'Reached first major milestone with verified creators', icon: Users },
  { year: '2023', title: 'Mobile App Launch', description: 'Native iOS & Android apps for on-the-go booking', icon: Smartphone },
  { year: '2024', title: '10K+ Professionals', description: 'Expanded globally with multi-currency support', icon: Globe },
  { year: '2024', title: 'AI-Powered Matching', description: 'Smart recommendations based on project requirements', icon: Zap },
  { year: '2025', title: 'Enterprise Solutions', description: 'Launched business accounts for teams & agencies', icon: Rocket },
];

const howItWorks = [
  {
    step: '01',
    title: 'Discover Talent',
    description: 'Browse verified professionals by category, location, budget, and style. View portfolios, read reviews, and compare options.',
    icon: Smartphone,
    items: ['Smart filters & search', 'Verified portfolios', 'Transparent pricing', 'Authentic reviews'],
  },
  {
    step: '02',
    title: 'Book Securely',
    description: 'Select your service, choose a date, and book with confidence. Payments held in escrow until work is delivered.',
    icon: Shield,
    items: ['Escrow protection', 'Flexible scheduling', 'Clear terms', 'Instant confirmation'],
  },
  {
    step: '03',
    title: 'Collaborate & Create',
    description: 'Work directly with your professional through our built-in messaging. Share files, give feedback, and track progress.',
    icon: MessageSquare,
    items: ['Real-time chat', 'File sharing', 'Revision tracking', 'Milestone payments'],
  },
];

export default function About() {
  return (
    <div className="pt-28 min-h-screen">

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-purple-500/5" />

        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width=%2260%22%20height=%2260%22%20viewBox=%220%200%2060%2060%22%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg%20fill=%22none%22%20fill-rule=%22evenodd%22%3E%3Cg%20fill=%22%239C92AC%22%20fill-opacity=%220.03%22%3E%3Cpath%20d=%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container-x py-20 lg:py-32 relative"
        >
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent border border-accent/20 text-sm font-medium mb-6">
              <Zap size={16} /> Since 2022 • 10K+ Professionals • 50K+ Projects
            </span>

            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Where Creativity{' '}
              <span className="text-accent">Meets Opportunity</span>
            </h1>

            <p className="text-lg lg:text-xl text-muted mb-10 max-w-2xl mx-auto leading-relaxed">
              PIXELLO is the premier marketplace connecting creative professionals with clients worldwide.
              We make it effortless to find, book, and collaborate with top-tier photographers, videographers,
              designers, and more.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/explore" className="btn-primary px-8 py-3 text-lg">
                Find a Creative Pro
                <ArrowRight size={20} className="ml-2" />
              </Link>

              <Link to="/register" className="btn-secondary px-8 py-3 text-lg">
                Join as a Professional
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Floating Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="container-x pb-16 relative"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="glass rounded-2xl border border-line p-6 text-center shadow-soft hover:shadow-lg transition"
              >
                <div className="grid h-14 w-14 place-items-center rounded-xl bg-accent/10 text-accent mx-auto mb-4">
                  <stat.icon size={28} />
                </div>

                <div className="text-3xl lg:text-4xl font-bold text-ink mb-1">
                  {stat.value}
                </div>

                <div className="text-sm text-muted">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Mission & Values */}
      <section className="container-x py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <SectionHeader
            title="Our Mission"
            subtitle="Why we exist and what drives us every day"
            className="mb-16"
          />

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent/10 text-accent">
                  <Target size={24} />
                </div>

                <h2 className="text-2xl font-bold">
                  Empowering Creative Independence
                </h2>
              </div>

              <p className="text-muted leading-relaxed text-lg">
                The creative economy is booming, yet talented professionals struggle to find consistent work,
                fair pay, and clients who value their craft. Meanwhile, businesses waste time and money searching
                for reliable creative partners.
              </p>

              <p className="text-muted leading-relaxed text-lg">
                PIXELLO bridges this gap with a platform built by creatives, for creatives. We handle the
                business side—payments, contracts, discovery, reviews—so professionals can focus on what they
                do best: creating extraordinary work.
              </p>

              <div className="flex flex-wrap gap-2 pt-4">
                <span className="px-3 py-1 text-sm rounded-full bg-accent/10 text-accent border border-accent/20">
                  Zero Commission on First Booking
                </span>
                <span className="px-3 py-1 text-sm rounded-full bg-emerald-100 text-emerald-700">
                  Escrow Protection
                </span>
                <span className="px-3 py-1 text-sm rounded-full bg-purple-100 text-purple-700">
                  Instant Payouts
                </span>
                <span className="px-3 py-1 text-sm rounded-full bg-blue-100 text-blue-700">
                  Verified Reviews
                </span>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-accent/20 to-purple-500/20">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="grid h-32 w-32 place-items-center rounded-full bg-accent/10 mx-auto mb-6">
                      <Heart size={40} className="text-accent" />
                    </div>

                    <h3 className="text-2xl font-bold mb-2">Built with Love</h3>
                    <p className="text-muted">
                      Every feature designed for creative workflows
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 -right-6 lg:-bottom-10 lg:-right-10 glass rounded-2xl border border-line p-6 shadow-xl max-w-sm">
                <div className="flex items-center gap-3 mb-4">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
                    <CheckCircle size={24} />
                  </div>

                  <div>
                    <h4 className="font-semibold">Our Promise</h4>
                    <p className="text-sm text-muted">
                      Fair. Transparent. Creator-first.
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2 text-muted">
                    <CheckCircle size={16} className="text-emerald-500" />
                    No hidden fees ever
                  </li>
                  <li className="flex items-center gap-2 text-muted">
                    <CheckCircle size={16} className="text-emerald-500" />
                    Professionals keep 90%+
                  </li>
                  <li className="flex items-center gap-2 text-muted">
                    <CheckCircle size={16} className="text-emerald-500" />
                    24/7 dispute support
                  </li>
                  <li className="flex items-center gap-2 text-muted">
                    <CheckCircle size={16} className="text-emerald-500" />
                    Verified portfolios only
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Values Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-20"
        >
          <SectionHeader
            title="Our Values"
            subtitle="The principles that guide every decision we make"
            className="mb-12"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <motion.article
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft transition"
              >
                <div className={`grid h-12 w-12 place-items-center rounded-xl mb-4 ${value.bgColor}`}>
                  <value.icon size={24} className={value.color} />
                </div>

                <h3 className="text-xl font-bold mb-2">{value.title}</h3>
                <p className="text-muted leading-relaxed">{value.description}</p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Categories We Serve */}
      <section className="container-x py-20 lg:py-28 bg-card/50">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <SectionHeader
            title="Creative Categories"
            subtitle="Diverse talent across every creative discipline"
            className="mb-12"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <motion.article
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft transition group cursor-pointer"
                onClick={() => {
                  window.location.href = `/explore?category=${cat.slug}`;
                }}
              >
                <div className={`grid h-14 w-14 place-items-center rounded-xl mb-4 ${cat.color.replace('text-', 'bg-')}/10 group-hover:scale-110 transition`}>
                  <cat.icon size={28} className={cat.color} />
                </div>

                <h3 className="font-semibold mb-1">{cat.label}</h3>
                <p className="text-sm text-muted">
                  {cat.count} professionals
                </p>

                <ArrowRight
                  className="mt-4 inline-block text-accent group-hover:translate-x-1 transition"
                  size={20}
                />
              </motion.article>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/categories" className="btn-secondary inline-flex items-center gap-2">
              View All Categories
              <ArrowRight size={20} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Journey Timeline */}
      <section className="container-x py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <SectionHeader
            title="Our Journey"
            subtitle="Milestones that shaped PIXELLO"
            className="mb-16"
          />

          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent/30 to-purple-500/30" />

            <div className="space-y-12 relative">
              {milestones.map((milestone, index) => (
                <motion.div
                  key={`${milestone.year}-${index}`}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-start gap-6 relative ${
                    index % 2 === 0 ? '' : 'flex-row-reverse'
                  }`}
                >
                  <div className={`flex-1 ${
                    index % 2 === 0 ? 'pr-8 text-right' : 'pl-8'
                  }`}>
                    <div className="glass rounded-2xl border border-line p-6 shadow-soft">
                      <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-accent/10 text-accent mb-3">
                        {milestone.year}
                      </span>

                      <h3 className="text-xl font-bold mb-2">
                        {milestone.title}
                      </h3>

                      <p className="text-muted">
                        {milestone.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex-shrink-0 relative z-10">
                    <div className={`grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent border-4 border-bg shadow-lg ${
                      index % 2 === 0 ? 'ml-auto' : 'mr-auto'
                    }`}>
                      <milestone.icon size={28} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Team */}
      <section className="container-x py-20 lg:py-28 bg-card/50">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <SectionHeader
            title="Meet the Team"
            subtitle="Passionate builders dedicated to the creative community"
            className="mb-16"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <motion.article
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl border border-line p-6 shadow-soft text-center transition"
              >
                <div className="relative mx-auto mb-4">
                  <div className="aspect-square w-28 rounded-2xl bg-gradient-to-br from-accent/20 to-purple-500/20 flex items-center justify-center">
                    <member.icon size={36} className="text-accent" />
                  </div>
                </div>

                <h3 className="font-bold mb-1">{member.name}</h3>
                <p className="text-sm text-accent font-medium mb-3">
                  {member.role}
                </p>
                <p className="text-sm text-muted leading-relaxed">
                  {member.bio}
                </p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="container-x py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <SectionHeader
            title="How It Works"
            subtitle="Simple steps to creative success"
            className="mb-16"
          />

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <motion.article
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="absolute left-1/2 -translate-x-1/2 top-0 w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-xl z-10">
                  {step.step}
                </div>

                <div className="glass rounded-2xl border border-line p-8 shadow-soft pt-16 relative">
                  <div className="grid h-14 w-14 place-items-center rounded-xl bg-accent/10 text-accent mb-4">
                    <step.icon size={28} />
                  </div>

                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted mb-6">{step.description}</p>

                  <ul className="space-y-2">
                    {step.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-muted"
                      >
                        <CheckCircle size={16} className="text-emerald-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link
              to="/explore"
              className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-lg"
            >
              Start Your Creative Journey
              <ArrowRight size={20} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-accent/10 via-transparent to-purple-500/10" />

        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width=%2260%22%20height=%2260%22%20viewBox=%220%200%2060%2060%22%20xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg%20fill=%22none%22%20fill-rule=%22evenodd%22%3E%3Cg%20fill=%22%239C92AC%22%20fill-opacity=%220.05%22%3E%3Cpath%20d=%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />

        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="container-x py-20 lg:py-28 relative"
        >
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to{' '}
              <span className="text-accent">Create Something Amazing</span>?
            </h2>

            <p className="text-lg text-muted mb-10">
              Join thousands of creatives and clients already collaborating on PIXELLO.
              Your next project starts here.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="btn-primary px-8 py-3 text-lg w-full sm:w-auto"
              >
                Get Started Free
                <ArrowRight size={20} className="ml-2" />
              </Link>

              <Link
                to="/explore"
                className="btn-secondary px-8 py-3 text-lg w-full sm:w-auto"
              >
                Browse Professionals
              </Link>
            </div>

            <p className="mt-6 text-sm text-muted">
              No credit card required • Cancel anytime • 14-day money-back guarantee
            </p>
          </div>
        </motion.section>
      </section>
    </div>
  );
}
