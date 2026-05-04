import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STATS = [
  { value: '12,000+', label: 'Issues Resolved' },
  { value: '94%', label: 'SLA Compliance' },
  { value: '48', label: 'Wards Covered' },
  { value: '4.8★', label: 'Citizen Rating' },
];

const STEPS = [
  { icon: 'edit_location_alt', num: '01', title: 'Report', desc: 'Submit a complaint with location, photo, and details in under a minute.', color: 'from-emerald to-emerald-dark' },
  { icon: 'monitoring', num: '02', title: 'Track', desc: 'Watch real-time progress as officials are assigned and dispatched.', color: 'from-violet to-violet-dark' },
  { icon: 'verified', num: '03', title: 'Resolved', desc: 'Get notified when fixed and provide feedback to close the ticket.', color: 'from-sky to-sky/80' },
];

const FEATURES = [
  { icon: 'map', title: 'Live Complaint Map', desc: 'View all reported issues across the city on an interactive real-time map.', color: 'text-emerald bg-emerald/10' },
  { icon: 'trending_up', title: 'Auto Escalation', desc: 'Tickets automatically escalate to higher authorities if unresolved on time.', color: 'text-violet bg-violet/10' },
  { icon: 'add_a_photo', title: 'Photo Evidence', desc: 'Geotagged photos ensure accuracy and provide visual proof of resolution.', color: 'text-sky bg-sky/10' },
  { icon: 'notifications_active', title: 'Real-time Alerts', desc: 'Stay updated via notifications at every stage of your complaint lifecycle.', color: 'text-amber bg-amber/10' },
  { icon: 'dashboard', title: 'Analytics Dashboard', desc: 'Publicly available data on ward-wise performance and resolution speed.', color: 'text-rose bg-rose/10' },
  { icon: 'thumb_up', title: 'Community Upvoting', desc: 'Upvote neighborhood issues to help authorities prioritize critical fixes.', color: 'text-emerald-light bg-emerald/10' },
];

const TESTIMONIALS = [
  { quote: '"I reported a non-working street light and it was fixed within 12 hours. The speed of response is unmatched!"', name: 'Animesh Kapoor', loc: 'Vijay Nagar, Indore', initials: 'AK', color: 'from-emerald to-emerald-dark' },
  { quote: '"The real-time tracking is a game-changer. You can actually see who is working on your problem and when it\'s done."', name: 'Priya Sharma', loc: 'Sapna Sangeeta, Indore', initials: 'PS', color: 'from-violet to-violet-dark' },
  { quote: '"UrbanEye brings transparency to city management. Now we know exactly where our ward budgets are being used."', name: 'Rajesh Varma', loc: 'Palasia, Indore', initials: 'RV', color: 'from-sky to-sky/80' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-aurora-deepest text-txt-primary font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-aurora-deepest/80 backdrop-blur-xl border-b border-glass-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <div className="bg-gradient-to-br from-emerald to-violet w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg">UE</div>
              <span className="text-xl font-bold tracking-tight text-txt-primary">Urban<span className="text-emerald">Eye</span></span>
            </div>
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-txt-secondary">
              <button onClick={() => scrollTo('features')} className="hover:text-emerald transition-colors">Features</button>
              <button onClick={() => scrollTo('how-it-works')} className="hover:text-emerald transition-colors">How It Works</button>
              <button onClick={() => scrollTo('stats')} className="hover:text-emerald transition-colors">Stats</button>
              <button onClick={() => scrollTo('cities')} className="hover:text-emerald transition-colors">Cities</button>
            </nav>
            <div className="flex items-center gap-3">
              {user ? (
                <button onClick={() => navigate('/dashboard')} className="btn-emerald">
                  <span className="material-symbols-outlined text-lg">space_dashboard</span> Dashboard
                </button>
              ) : (
                <>
                  <button onClick={() => navigate('/login')} className="hidden sm:block text-sm font-medium text-txt-secondary px-4 py-2 rounded-xl hover:bg-white/5 transition-all">Login</button>
                  <button onClick={() => navigate('/register')} className="btn-emerald">Register Now</button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Animated background blobs */}
        <div className="aurora-blob aurora-blob-emerald w-[500px] h-[500px] -top-32 -right-32 animate-float-slow" />
        <div className="aurora-blob aurora-blob-violet w-[400px] h-[400px] bottom-0 left-1/4 animate-float-mid" />
        <div className="aurora-blob aurora-blob-sky w-[300px] h-[300px] top-1/3 right-1/3 animate-float-slow" style={{ animationDelay: '5s' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="flex flex-col gap-8">
              <div className="inline-flex items-center gap-2 bg-white/5 border border-glass-border backdrop-blur-md px-4 py-2 rounded-full w-fit">
                <span className="text-lg">🏙️</span>
                <span className="text-txt-secondary text-sm font-medium tracking-wide">Smart City Initiative — Indore</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-black leading-[1.08] tracking-tight">
                Your City. <br />Your <span className="text-emerald">Eye.</span> <br />Your <span className="text-violet-light">Impact.</span>
              </h1>
              <p className="text-txt-secondary text-lg lg:text-xl max-w-xl leading-relaxed">
                Report civic issues, track resolutions in real-time, and hold authorities accountable — all in one powerful platform.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mt-2">
                <button onClick={() => navigate(user ? '/complaints/new' : '/register')} className="bg-emerald hover:bg-emerald-dark text-white px-8 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all group">
                  Report an Issue <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </button>
                <button onClick={() => scrollTo('how-it-works')} className="border border-glass-border-light hover:border-txt-muted text-txt-secondary hover:text-txt-primary px-8 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all">
                  See How It Works
                </button>
              </div>
              <div className="flex flex-wrap gap-x-8 gap-y-3 mt-4 text-txt-muted text-sm font-medium">
                <span className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald text-sm">check_circle</span> Free for citizens</span>
                <span className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald text-sm">check_circle</span> Real-time tracking</span>
                <span className="flex items-center gap-2"><span className="material-symbols-outlined text-emerald text-sm">check_circle</span> 24h SLA guarantee</span>
              </div>
            </div>

            {/* Mockup Card */}
            <div className="hidden lg:block relative">
              <div className="glass-card rounded-[2rem] p-8 relative overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-txt-primary font-bold text-xl">Issue Tracking</h3>
                  <span className="bg-emerald/15 text-emerald-light text-xs font-bold uppercase px-3 py-1 rounded-full">In Progress</span>
                </div>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-violet/15 flex items-center justify-center text-violet-light">
                      <span className="material-symbols-outlined">road</span>
                    </div>
                    <div>
                      <p className="text-txt-primary font-bold">Severe Pothole</p>
                      <p className="text-txt-muted text-sm">MG Road, Near High Court</p>
                    </div>
                  </div>
                  <div className="h-48 w-full bg-aurora-dark rounded-2xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald/5 to-violet/5" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div className="bg-emerald p-2 rounded-full animate-bounce">
                        <span className="material-symbols-outlined text-white">location_on</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-txt-muted uppercase">
                      <span>Resolution Progress</span><span>75%</span>
                    </div>
                    <div className="w-full h-2 bg-aurora-dark rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald to-violet w-[75%] rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-12 glass-card p-5 rounded-2xl max-w-[200px]">
                <p className="text-xs font-medium text-txt-muted mb-1">Assigned to</p>
                <p className="font-bold text-txt-primary">Zonal Officer 04</p>
                <div className="flex -space-x-2 mt-3">
                  <div className="w-8 h-8 rounded-full border-2 border-aurora-dark bg-violet/30" />
                  <div className="w-8 h-8 rounded-full border-2 border-aurora-dark bg-emerald/30" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-12 border-t border-b border-glass-border bg-aurora-dark/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-black text-emerald mb-1">{s.value}</p>
                <p className="text-txt-muted text-sm font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 relative overflow-hidden">
        <div className="aurora-blob aurora-blob-violet w-[300px] h-[300px] -right-32 top-0 opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <p className="text-emerald font-semibold uppercase tracking-widest text-sm mb-3">Simple Process</p>
            <h2 className="text-3xl md:text-4xl font-black text-txt-primary">Three steps to get it fixed</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {STEPS.map((step) => (
              <div key={step.title} className="glass-card-hover flex flex-col items-center text-center group p-8">
                <div className="text-xs font-bold text-txt-muted mb-4 tracking-widest">{step.num}</div>
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 group-hover:scale-105 transition-transform`}>
                  <span className="material-symbols-outlined text-white text-3xl">{step.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-txt-primary mb-3">{step.title}</h3>
                <p className="text-txt-secondary text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 border-t border-glass-border relative">
        <div className="aurora-blob aurora-blob-emerald w-[400px] h-[400px] -left-48 bottom-0 opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <p className="text-violet font-semibold uppercase tracking-widest text-sm mb-3">Features</p>
            <h2 className="text-3xl md:text-4xl font-black text-txt-primary">Everything a smart city needs</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass-card-hover p-8">
                <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center mb-5`}>
                  <span className="material-symbols-outlined">{f.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-txt-primary mb-2">{f.title}</h3>
                <p className="text-txt-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 border-t border-glass-border relative overflow-hidden">
        <div className="aurora-blob aurora-blob-sky w-[300px] h-[300px] right-0 top-1/2 opacity-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <p className="text-sky font-semibold uppercase tracking-widest text-sm mb-3">Testimonials</p>
            <h2 className="text-3xl md:text-4xl font-black text-txt-primary">Citizens love UrbanEye</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card p-8">
                <p className="text-txt-secondary text-base italic mb-8 leading-relaxed">{t.quote}</p>
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 bg-gradient-to-br ${t.color} rounded-full flex items-center justify-center font-bold text-sm text-white`}>{t.initials}</div>
                  <div>
                    <p className="text-txt-primary font-semibold text-sm">{t.name}</p>
                    <p className="text-txt-muted text-xs">{t.loc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto rounded-[2rem] glass-card p-12 lg:p-20 text-center relative overflow-hidden">
          <div className="aurora-blob aurora-blob-emerald w-48 h-48 top-0 right-0 opacity-20" />
          <div className="aurora-blob aurora-blob-violet w-36 h-36 bottom-0 left-0 opacity-20" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-txt-primary mb-6">Ready to fix your city?</h2>
            <p className="text-txt-secondary text-lg max-w-2xl mx-auto mb-10">Join over 50,000+ citizens of Indore in making our city cleaner, safer, and smarter.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <button onClick={() => navigate('/dashboard')} className="bg-emerald hover:bg-emerald-dark text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2">
                  Go to Dashboard <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              ) : (
                <>
                  <button onClick={() => navigate('/register')} className="bg-emerald hover:bg-emerald-dark text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all">Register as Citizen →</button>
                  <button onClick={() => navigate('/login')} className="border border-glass-border-light hover:bg-white/5 text-txt-primary px-10 py-4 rounded-2xl font-bold text-lg transition-all">Official Login</button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="cities" className="py-20 border-t border-glass-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="w-8 h-8 bg-gradient-to-br from-emerald to-violet rounded-lg flex items-center justify-center text-white font-bold text-sm">UE</div>
                <span className="text-white text-lg font-bold tracking-tight">UrbanEye</span>
              </div>
              <p className="text-txt-muted text-sm leading-relaxed mb-6">Empowering citizens to build smarter, better cities through technology and transparency.</p>
              <div className="flex gap-3">
                {['public', 'alternate_email', 'call'].map((icon) => (
                  <span key={icon} className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center text-txt-muted hover:text-emerald hover:bg-emerald/10 transition-colors cursor-pointer border border-glass-border">
                    <span className="material-symbols-outlined text-sm">{icon}</span>
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-txt-primary font-semibold mb-6 text-sm">Quick Links</h4>
              <ul className="space-y-3 text-txt-muted text-sm">
                {['About Portal', 'Track Complaint', 'Resolution Stats', 'Citizen Charter', 'Privacy Policy'].map((l) => (
                  <li key={l}><span className="hover:text-emerald transition-colors cursor-pointer">{l}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-txt-primary font-semibold mb-6 text-sm">Active Cities</h4>
              <ul className="space-y-3 text-txt-muted text-sm">
                {['Indore', 'Surat', 'Bhopal', 'Pune', 'Ujjain'].map((c) => (
                  <li key={c}><span className="hover:text-emerald transition-colors cursor-pointer">{c}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-txt-primary font-semibold mb-6 text-sm">Contact Us</h4>
              <ul className="space-y-3 text-txt-muted text-sm">
                <li className="flex gap-3"><span className="material-symbols-outlined text-emerald text-base">location_on</span> Indore Municipal Corp, Indore, MP</li>
                <li className="flex gap-3"><span className="material-symbols-outlined text-violet text-base">mail</span> support@urbaneye.in</li>
                <li className="flex gap-3"><span className="material-symbols-outlined text-emerald text-base">call</span> Toll Free: 1800-311-2024</li>
              </ul>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-glass-border flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-txt-muted text-xs">© 2024 UrbanEye. All rights reserved. A Smart City Initiative.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
