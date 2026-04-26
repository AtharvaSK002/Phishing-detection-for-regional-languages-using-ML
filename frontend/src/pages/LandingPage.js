import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../App';
import { Shield, ShieldAlert, Zap, Globe, BarChart3, Lock, ChevronRight, Terminal } from 'lucide-react';
import { Button } from '../components/ui/button';

const HERO_BG = 'https://images.pexels.com/photos/10325707/pexels-photo-10325707.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';

function TypewriterText({ texts, speed = 80 }) {
  const [index, setIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = texts[index];
    const timer = setTimeout(() => {
      if (!deleting) {
        if (charIndex < current.length) {
          setCharIndex(c => c + 1);
        } else {
          setTimeout(() => setDeleting(true), 1500);
        }
      } else {
        if (charIndex > 0) {
          setCharIndex(c => c - 1);
        } else {
          setDeleting(false);
          setIndex(i => (i + 1) % texts.length);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timer);
  }, [charIndex, deleting, index, texts, speed]);

  return (
    <span className="text-orange-500">
      {texts[index].slice(0, charIndex)}
      <span className="animate-pulse">|</span>
    </span>
  );
}

const SCAM_EXAMPLES = [
  { lang: 'English', text: 'Your bank account is blocked. Click here immediately.', type: 'Banking Fraud' },
  { lang: 'Hinglish', text: 'Aapka account block ho gaya hai, turant verify karein', type: 'Account Scam' },
  { lang: 'Mixed', text: 'Congratulations! Aapne lottery jeeti hai worth Rs 10 lakhs', type: 'Lottery Scam' },
  { lang: 'Hindi', text: 'OTP share mat karo kisi se bhi', type: 'OTP Fraud' },
  { lang: 'English', text: 'Work from home and earn Rs 50,000 daily!', type: 'Job Scam' },
  { lang: 'Hinglish', text: 'Aapka Aadhaar card expire hone wala hai. Update karein', type: 'KYC Scam' },
];

const FEATURES = [
  { icon: Shield, title: 'ML Detection', desc: 'Ensemble ML model with TF-IDF, Logistic Regression, Naive Bayes & Random Forest' },
  { icon: Globe, title: 'Multilingual', desc: 'Supports English, Hindi, Hinglish & mixed-language SMS detection' },
  { icon: Zap, title: 'Real-time Analysis', desc: 'Instant phishing prediction with confidence scores & risk assessment' },
  { icon: BarChart3, title: 'Detailed Reports', desc: 'Suspicious keyword extraction, pattern analysis & scan history' },
  { icon: Lock, title: 'Secure Auth', desc: 'JWT authentication with encrypted passwords & protected routes' },
  { icon: Terminal, title: 'NLP Pipeline', desc: 'Advanced text preprocessing with Hindi stopwords & Hinglish normalization' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen" style={{ background: '#050505' }}>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: 'rgba(5,5,5,0.8)', backdropFilter: 'blur(20px)', borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="landing-logo">
            <ShieldAlert className="w-6 h-6 text-orange-500" />
            <span className="font-bold text-white text-lg" style={{ fontFamily: 'Chivo, sans-serif' }}>SMS Guard</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard">
                <Button data-testid="go-to-dashboard-btn" className="bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm px-6">
                  Dashboard <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button data-testid="login-nav-btn" variant="ghost" className="text-zinc-400 hover:text-white hover:bg-white/5 rounded-sm">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button data-testid="signup-nav-btn" className="bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm px-6">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <img src={HERO_BG} alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(5,5,5,0.7), rgba(5,5,5,0.95))' }} />
        </div>
        <div className="absolute inset-0 grid-bg z-0" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 md:py-0">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7">
              <div className="fade-in-up">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500 mb-4 font-mono">
                  AI-Powered Phishing Detection
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[1.05]" style={{ fontFamily: 'Chivo, sans-serif' }}>
                  Multilingual SMS<br />
                  <span className="text-orange-500">Threat Scanner</span>
                </h1>
                <p className="mt-6 text-base text-zinc-400 max-w-lg leading-relaxed font-mono">
                  Detect phishing in{' '}
                  <TypewriterText texts={['English messages', 'Hindi messages', 'Hinglish messages', 'Mixed language SMS']} />
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link to={user ? '/dashboard' : '/signup'}>
                    <Button data-testid="get-started-btn" className="bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm px-8 py-6 text-base glow-orange">
                      Start Scanning <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <a href="#features">
                    <Button data-testid="learn-more-btn" variant="outline" className="border-zinc-700 text-white hover:border-orange-500 hover:text-orange-500 rounded-sm px-8 py-6 text-base bg-transparent">
                      Learn More
                    </Button>
                  </a>
                </div>
              </div>
            </div>
            <div className="md:col-span-5 fade-in-up fade-in-up-delay-2">
              <div className="border rounded-sm p-6" style={{ background: '#111111', borderColor: '#262626' }}>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-xs text-zinc-500 ml-2 font-mono">threat_analysis.log</span>
                </div>
                <div className="space-y-2 font-mono text-xs">
                  <p className="text-zinc-500">{'>'} Scanning SMS message...</p>
                  <p className="text-zinc-500">{'>'} Language detected: <span className="text-orange-500">Hinglish</span></p>
                  <p className="text-zinc-500">{'>'} Running TF-IDF vectorization...</p>
                  <p className="text-zinc-500">{'>'} Ensemble model prediction:</p>
                  <p className="text-red-400 font-bold">{'>'} RESULT: PHISHING DETECTED [97.3%]</p>
                  <p className="text-zinc-500">{'>'} Risk Level: <span className="text-red-400">CRITICAL</span></p>
                  <p className="text-zinc-500">{'>'} Keywords: urgent, verify, blocked</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scam Examples Banner */}
      <section className="py-16 border-t border-b" style={{ borderColor: '#262626', background: '#0a0a0a' }}>
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500 mb-2 font-mono text-center">Common Scam Patterns in India</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-center mb-10" style={{ fontFamily: 'Chivo, sans-serif' }}>
            Can You Spot the Phishing?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCAM_EXAMPLES.map((ex, i) => (
              <div key={i} className="border rounded-sm p-4 transition-all duration-200 hover:border-orange-500/50" style={{ background: '#111111', borderColor: '#262626' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="badge-phishing text-xs px-2 py-0.5 rounded-sm font-mono">{ex.type}</span>
                  <span className="text-xs text-zinc-500 font-mono">{ex.lang}</span>
                </div>
                <p className="text-sm text-zinc-300 font-mono leading-relaxed">"{ex.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500 mb-2 font-mono text-center">System Capabilities</p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-center mb-12" style={{ fontFamily: 'Chivo, sans-serif' }}>
            Technical Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="border rounded-sm p-6 transition-all duration-200 hover:border-orange-500/50 group" style={{ background: '#111111', borderColor: '#262626' }}>
                <f.icon className="w-8 h-8 text-orange-500 mb-4 transition-transform duration-200 group-hover:scale-110" />
                <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: 'Chivo, sans-serif' }}>{f.title}</h3>
                <p className="text-sm text-zinc-400 font-mono leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t" style={{ borderColor: '#262626' }}>
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>
            Protect Yourself from SMS Phishing
          </h2>
          <p className="text-zinc-400 font-mono text-sm mb-8">
            Start scanning messages now. Supports English, Hindi, Hinglish & mixed language SMS.
          </p>
          <Link to={user ? '/dashboard' : '/signup'}>
            <Button data-testid="cta-get-started-btn" className="bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm px-10 py-6 text-base glow-orange">
              Start Free <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8" style={{ borderColor: '#262626', background: '#0a0a0a' }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-orange-500" />
            <span className="font-bold text-white text-sm" style={{ fontFamily: 'Chivo, sans-serif' }}>SMS Guard</span>
          </div>
          <p className="text-xs text-zinc-500 font-mono">
            AI-Powered Multilingual SMS Phishing Detection System | Final Year Major Project
          </p>
        </div>
      </footer>
    </div>
  );
}
