import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import Navbar from '../components/Navbar';
import { ShieldCheck, ShieldAlert, AlertTriangle, Search, Trash2, Globe, BarChart3, Activity } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

const EXAMPLE_MESSAGES = [
  { text: 'Your bank account has been blocked. Click here to verify immediately.', lang: 'English' },
  { text: 'Aapka bank account block ho gaya hai, turant verify karein warna account band ho jayega', lang: 'Hinglish' },
  { text: 'Congratulations! Aapne lottery jeeti hai worth Rs 10 lakhs. Claim now.', lang: 'Mixed' },
  { text: 'Your order has been shipped. Delivery by tomorrow.', lang: 'English' },
  { text: 'Meeting reminder at 3 PM today in conference room.', lang: 'English' },
  { text: 'OTP share mat karo kisi se bhi', lang: 'Hinglish' },
];

export default function DashboardPage() {
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [stats, setStats] = useState({ total_scans: 0, phishing_detected: 0, legit_detected: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get(`${API}/stats`, { withCredentials: true });
      setStats(data);
    } catch (e) { /* ignore */ }
  };

  const handleScan = async () => {
    if (!message.trim()) { toast.error('Please enter an SMS message'); return; }
    setScanning(true);
    setResult(null);
    try {
      const { data } = await axios.post(`${API}/predict`, { message: message.trim() }, { withCredentials: true });
      setResult(data);
      fetchStats();
      toast.success('Analysis complete');
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Analysis failed');
    } finally {
      setScanning(false);
    }
  };

  const handleClear = () => {
    setMessage('');
    setResult(null);
  };

  const isPhishing = result?.prediction === 'phishing';

  return (
    <div className="min-h-screen grid-bg" style={{ background: '#050505' }}>
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-12" data-testid="dashboard-page">
        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-8 fade-in-up">
          <div className="border rounded-sm p-4 flex items-center gap-3" style={{ background: '#111111', borderColor: '#262626' }} data-testid="stat-total-scans">
            <Activity className="w-5 h-5 text-orange-500 shrink-0" />
            <div>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Total Scans</p>
              <p className="text-xl font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>{stats.total_scans}</p>
            </div>
          </div>
          <div className="border rounded-sm p-4 flex items-center gap-3" style={{ background: '#111111', borderColor: '#262626' }} data-testid="stat-phishing-detected">
            <ShieldAlert className="w-5 h-5 shrink-0" style={{ color: '#ff3b30' }} />
            <div>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Phishing</p>
              <p className="text-xl font-bold" style={{ color: '#ff3b30', fontFamily: 'Chivo, sans-serif' }}>{stats.phishing_detected}</p>
            </div>
          </div>
          <div className="border rounded-sm p-4 flex items-center gap-3" style={{ background: '#111111', borderColor: '#262626' }} data-testid="stat-legit-detected">
            <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: '#33ff88' }} />
            <div>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">Legitimate</p>
              <p className="text-xl font-bold" style={{ color: '#33ff88', fontFamily: 'Chivo, sans-serif' }}>{stats.legit_detected}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Scanner Panel */}
          <div className="lg:col-span-2 space-y-6">
            <div className="border rounded-sm p-6 fade-in-up fade-in-up-delay-1" style={{ background: '#111111', borderColor: '#262626' }} data-testid="scanner-panel">
              <div className="flex items-center gap-2 mb-1">
                <Search className="w-4 h-4 text-orange-500" />
                <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>SMS Threat Scanner</h2>
              </div>
              <p className="text-xs text-zinc-500 font-mono mb-4">
                Paste any SMS message below. Supports English, Hindi, Hinglish & mixed language.
              </p>

              <Textarea
                data-testid="sms-input"
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Paste SMS message here... (English / Hindi / Hinglish)"
                className="bg-black border-zinc-800 text-white placeholder:text-zinc-600 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-sm font-mono min-h-[120px] text-sm resize-none"
                maxLength={2000}
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-zinc-600 font-mono">{message.length}/2000</span>
                <div className="flex gap-2">
                  <Button data-testid="clear-btn" variant="outline" onClick={handleClear} className="border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 rounded-sm text-xs font-mono gap-1 bg-transparent">
                    <Trash2 className="w-3 h-3" /> Clear
                  </Button>
                  <Button data-testid="analyze-sms-button" onClick={handleScan} disabled={scanning || !message.trim()} className="bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm text-xs font-mono gap-1 px-6 disabled:opacity-50">
                    {scanning ? (
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        Scanning...
                      </span>
                    ) : (
                      <><Search className="w-3 h-3" /> Analyze</>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Result */}
            {result && (
              <div className={`border rounded-sm p-6 fade-in-up ${isPhishing ? 'animate-border-glow' : ''}`} style={{ background: '#111111', borderColor: isPhishing ? 'rgba(255,59,48,0.5)' : 'rgba(51,255,136,0.3)' }} data-testid="result-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {isPhishing ?
                      <ShieldAlert className="w-8 h-8" style={{ color: '#ff3b30' }} /> :
                      <ShieldCheck className="w-8 h-8" style={{ color: '#33ff88' }} />
                    }
                    <div>
                      <h3 className="text-xl font-bold" style={{ color: isPhishing ? '#ff3b30' : '#33ff88', fontFamily: 'Chivo, sans-serif' }} data-testid="prediction-label">
                        {isPhishing ? 'PHISHING DETECTED' : 'LEGITIMATE MESSAGE'}
                      </h3>
                      <p className="text-xs text-zinc-500 font-mono">Analyzed at {new Date().toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <Badge className={`${isPhishing ? 'badge-phishing' : 'badge-safe'} text-xs font-mono px-3 py-1 rounded-sm`} data-testid="risk-badge">
                    {result.risk_level?.toUpperCase()}
                  </Badge>
                </div>

                {/* Probability Bars */}
                <div className="space-y-3 mb-5">
                  <div data-testid="phishing-probability">
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-zinc-400">Phishing Probability</span>
                      <span style={{ color: '#ff3b30' }}>{result.phishing_probability}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
                      <div className="h-full rounded-full transition-all duration-700 progress-phishing" style={{ width: `${result.phishing_probability}%` }} />
                    </div>
                  </div>
                  <div data-testid="legit-probability">
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-zinc-400">Legitimate Probability</span>
                      <span style={{ color: '#33ff88' }}>{result.legitimate_probability}%</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1a1a1a' }}>
                      <div className="h-full rounded-full transition-all duration-700 progress-safe" style={{ width: `${result.legitimate_probability}%` }} />
                    </div>
                  </div>
                </div>

                {/* Language */}
                <div className="flex items-center gap-2 mb-4" data-testid="language-detected">
                  <Globe className="w-3.5 h-3.5 text-orange-500" />
                  <span className="text-xs font-mono text-zinc-400">Language detected:</span>
                  <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/30 text-xs font-mono rounded-sm">
                    {result.language_detected}
                  </Badge>
                </div>

                {/* Suspicious Keywords */}
                {result.suspicious_keywords?.length > 0 && (
                  <div className="mb-4" data-testid="suspicious-keywords">
                    <p className="text-xs font-mono text-zinc-400 mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-yellow-500" /> Suspicious Keywords
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.suspicious_keywords.map((kw, i) => (
                        <span key={i} className="text-xs font-mono px-2 py-0.5 rounded-sm" style={{ background: 'rgba(255,170,0,0.1)', color: '#ffaa00', border: '1px solid rgba(255,170,0,0.2)' }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reasons */}
                {result.reasons?.length > 0 && (
                  <div data-testid="analysis-reasons">
                    <p className="text-xs font-mono text-zinc-400 mb-2 flex items-center gap-1">
                      <BarChart3 className="w-3 h-3 text-orange-500" /> Analysis
                    </p>
                    <ul className="space-y-1.5">
                      {result.reasons.map((r, i) => (
                        <li key={i} className="text-xs font-mono text-zinc-300 flex items-start gap-2">
                          <span className="text-orange-500 mt-0.5">{'>'}</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar - Examples */}
          <div className="space-y-4 fade-in-up fade-in-up-delay-2">
            <div className="border rounded-sm p-4" style={{ background: '#111111', borderColor: '#262626' }}>
              <h3 className="text-sm font-bold text-white mb-3" style={{ fontFamily: 'Chivo, sans-serif' }}>Quick Test Examples</h3>
              <div className="space-y-2">
                {EXAMPLE_MESSAGES.map((ex, i) => (
                  <button
                    key={i}
                    data-testid={`example-msg-${i}`}
                    onClick={() => setMessage(ex.text)}
                    className="w-full text-left border rounded-sm p-3 transition-all duration-200 hover:border-orange-500/50 group"
                    style={{ background: '#0a0a0a', borderColor: '#262626' }}
                  >
                    <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider">{ex.lang}</span>
                    <p className="text-xs font-mono text-zinc-400 group-hover:text-zinc-300 mt-0.5 line-clamp-2 transition-colors duration-200">{ex.text}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="border rounded-sm p-4" style={{ background: '#111111', borderColor: '#262626' }}>
              <h3 className="text-sm font-bold text-orange-500 mb-3" style={{ fontFamily: 'Chivo, sans-serif' }}>Phishing Tips</h3>
              <ul className="space-y-2 text-xs font-mono text-zinc-400">
                <li className="flex items-start gap-2"><span className="text-orange-500">{'>'}</span>Never share OTP with anyone</li>
                <li className="flex items-start gap-2"><span className="text-orange-500">{'>'}</span>Banks never ask for PIN via SMS</li>
                <li className="flex items-start gap-2"><span className="text-orange-500">{'>'}</span>Ignore lottery/prize messages</li>
                <li className="flex items-start gap-2"><span className="text-orange-500">{'>'}</span>Verify sender before clicking links</li>
                <li className="flex items-start gap-2"><span className="text-orange-500">{'>'}</span>KYC updates go to official apps only</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
