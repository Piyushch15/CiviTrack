import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPinIcon, CameraIcon, ZapIcon, ShieldCheckIcon, TrendingUpIcon,
  ArrowRightIcon, CheckCircle2Icon, AlertTriangleIcon, GaugeIcon,
} from 'lucide-react';

const STEPS = [
  { icon: CameraIcon, title: 'Snap & Report', desc: 'Photograph the issue — road, sewage, or garbage. Your GPS is captured automatically.' },
  { icon: ZapIcon, title: 'Auto-Processing', desc: 'We geocode your location, identify the responsible authority, and draft the complaint.' },
  { icon: ShieldCheckIcon, title: 'Official Submission', desc: 'The complaint is sent via email to the correct municipal body on your behalf.' },
  { icon: TrendingUpIcon, title: 'Live Tracking', desc: 'Monitor Sent → In Progress → Resolved status and re-send if needed.' },
];

const STATS = [
  { label: 'Cities Covered', value: '50+' },
  { label: 'Complaints Tracked', value: '12K+' },
  { label: 'Resolved Issues', value: '8.4K' },
  { label: 'Avg. Resolution', value: '4.2 days' },
];

const CATEGORIES = [
  { emoji: '🛣️', title: 'Road Damage', desc: 'Potholes, broken pavements, missing manholes', color: 'bg-blue-50 text-blue-700' },
  { emoji: '🚰', title: 'Sewage Issues', desc: 'Drainage overflow, broken pipes, waterlogging', color: 'bg-teal-50 text-teal-700' },
  { emoji: '🗑️', title: 'Garbage Problems', desc: 'Overflowing bins, illegal dumping, littering', color: 'bg-amber-50 text-amber-700' },
];

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Hero */}
      <section className="hero-gradient text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMwLTkuOTQtOC4wNi0xOC0xOC0xOFYwaDQydjQySDE4QzI3Ljk0IDQyIDM2IDMzLjk0IDM2IDI0VjE4eiIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIvPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm mb-8">
              <span className="w-2 h-2 rounded-full bg-secondary-container animate-pulse-soft" />
              <span className="text-sm font-medium text-white/90">Smart Civic Reporting for India</span>
            </div>
            <h1 className="font-display text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
              Your Voice,<br />
              <span className="text-secondary-container">Their</span> Action.
            </h1>
            <p className="text-lg text-white/80 mb-10 max-w-2xl leading-relaxed">
              CiviTrack lets you report civic issues directly to your municipal authority — in 60 seconds.
              Photo, GPS, category. We handle the rest: email, tracking, and follow-up.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to={user ? '/report' : '/register'} className="btn-primary bg-white text-primary hover:bg-white/90 text-base px-8 py-4">
                Report an Issue <ArrowRightIcon className="w-5 h-5" />
              </Link>
              <Link to="/dashboard" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-white/30 text-white hover:bg-white/10 transition-all font-display font-semibold text-base">
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats banner */}
      <section className="bg-surface-container-lowest shadow-card border-b border-outline-variant/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <p className="font-display font-extrabold text-3xl text-primary">{s.value}</p>
                <p className="text-sm text-on-surface-variant font-body mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="page-content">
        <div className="text-center mb-12">
          <p className="text-sm font-display font-semibold text-secondary uppercase tracking-wider mb-3">How It Works</p>
          <h2 className="font-display text-3xl font-bold text-on-surface">From Report to Resolution</h2>
          <p className="text-on-surface-variant mt-3 max-w-xl mx-auto">A streamlined 4-step flow that turns a citizen's frustration into an official municipal complaint.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => (
            <div key={i} className="card p-6 flex flex-col gap-4 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="w-12 h-12 rounded-xl hero-gradient flex items-center justify-center shadow-ambient">
                <step.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs font-display font-bold text-primary uppercase tracking-wider mb-1">Step {i + 1}</div>
                <h3 className="font-display font-bold text-lg text-on-surface mb-2">{step.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-surface-container-low py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-sm font-display font-semibold text-secondary uppercase tracking-wider mb-3">Issue Types</p>
            <h2 className="font-display text-3xl font-bold text-on-surface">What Can You Report?</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {CATEGORIES.map(cat => (
              <div key={cat.title} className="card p-8 text-center group hover:scale-105 transition-transform">
                <div className="text-5xl mb-4">{cat.emoji}</div>
                <h3 className="font-display font-bold text-xl text-on-surface mb-2">{cat.title}</h3>
                <p className="text-sm text-on-surface-variant">{cat.desc}</p>
                <div className={`mt-4 inline-block px-3 py-1 rounded-full text-xs font-semibold ${cat.color}`}>Available Now</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="page-content text-center">
        <div className="card-section max-w-2xl mx-auto text-center py-16">
          <GaugeIcon className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="font-display text-3xl font-bold text-on-surface mb-4">Ready to Make a Difference?</h2>
          <p className="text-on-surface-variant mb-8">Join thousands of citizens already using CiviTrack to hold authorities accountable.</p>
          <Link to={user ? '/report' : '/register'} className="btn-primary text-base px-10 py-4">
            {user ? 'Report Now' : 'Create Your Account'} <ArrowRightIcon className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-container border-t border-outline-variant/20 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <MapPinIcon className="w-5 h-5 text-primary" />
            <span className="font-display font-bold text-on-surface">CiviTrack</span>
          </div>
          <p className="text-sm text-on-surface-variant">Fighting civic negligence, one complaint at a time. · Built with ❤️ for India</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
