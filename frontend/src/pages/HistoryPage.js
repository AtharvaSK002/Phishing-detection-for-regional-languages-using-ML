import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import Navbar from '../components/Navbar';
import { History, ShieldCheck, ShieldAlert, Trash2, Globe } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await axios.get(`${API}/history`, { withCredentials: true });
      setHistory(data);
    } catch (e) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Clear all scan history?')) return;
    try {
      await axios.delete(`${API}/history`, { withCredentials: true });
      setHistory([]);
      toast.success('History cleared');
    } catch (e) {
      toast.error('Failed to clear history');
    }
  };

  return (
    <div className="min-h-screen grid-bg" style={{ background: '#050505' }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-20 pb-12" data-testid="history-page">
        <div className="flex items-center justify-between mb-6 fade-in-up">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-orange-500" />
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>Scan History</h1>
          </div>
          {history.length > 0 && (
            <Button data-testid="clear-history-btn" variant="outline" onClick={clearHistory} className="border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-400/50 rounded-sm text-xs font-mono gap-1 bg-transparent">
              <Trash2 className="w-3 h-3" /> Clear All
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="border rounded-sm p-12 text-center fade-in-up" style={{ background: '#111111', borderColor: '#262626' }}>
            <History className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 font-mono text-sm">No scans yet</p>
            <p className="text-zinc-600 font-mono text-xs mt-1">Go to Dashboard to scan your first message</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item, i) => {
              const isPhishing = item.prediction === 'phishing';
              return (
                <div
                  key={i}
                  data-testid={`history-item-${i}`}
                  className="border rounded-sm p-4 transition-all duration-200 hover:border-orange-500/30 fade-in-up"
                  style={{
                    background: '#111111',
                    borderColor: isPhishing ? 'rgba(255,59,48,0.2)' : '#262626',
                    animationDelay: `${i * 0.05}s`
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {isPhishing ?
                        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#ff3b30' }} /> :
                        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#33ff88' }} />
                      }
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-mono text-zinc-300 truncate">{item.message}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge className={`${isPhishing ? 'badge-phishing' : 'badge-safe'} text-[10px] font-mono px-2 py-0.5 rounded-sm`}>
                            {isPhishing ? 'PHISHING' : 'LEGITIMATE'}
                          </Badge>
                          <span className="text-[10px] font-mono text-zinc-600">
                            {isPhishing ? item.phishing_probability : item.legitimate_probability}% confidence
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-mono text-zinc-600">
                            <Globe className="w-2.5 h-2.5" />
                            {item.language_detected}
                          </span>
                        </div>
                        {item.suspicious_keywords?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {item.suspicious_keywords.slice(0, 5).map((kw, j) => (
                              <span key={j} className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm" style={{ background: 'rgba(255,170,0,0.1)', color: '#ffaa00', border: '1px solid rgba(255,170,0,0.15)' }}>
                                {kw}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] font-mono text-zinc-600">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}
                      </p>
                      <p className="text-[10px] font-mono text-zinc-700">
                        {item.created_at ? new Date(item.created_at).toLocaleTimeString() : ''}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
