import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '../App';
import Navbar from '../components/Navbar';
import { User, Mail, Calendar, Shield, BarChart3, ShieldAlert, ShieldCheck, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, metRes] = await Promise.all([
          axios.get(`${API}/profile`, { withCredentials: true }),
          axios.get(`${API}/model-metrics`, { withCredentials: true }).catch(() => ({ data: null })),
        ]);
        setProfile(profRes.data);
        setMetrics(metRes.data);
      } catch (e) { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#050505' }}>
      <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const pieData = profile ? [
    { name: 'Phishing', value: profile.phishing_detected || 0 },
    { name: 'Legitimate', value: profile.legit_detected || 0 },
  ] : [];
  const PIE_COLORS = ['#ff3b30', '#33ff88'];
  const hasScans = (profile?.total_scans || 0) > 0;

  const barData = metrics ? Object.entries(metrics).map(([name, m]) => ({
    name: name.replace(' ', '\n'),
    accuracy: m.accuracy,
    f1: m.f1_score,
  })) : [];

  return (
    <div className="min-h-screen grid-bg" style={{ background: '#050505' }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 pt-20 pb-12" data-testid="profile-page">
        <div className="flex items-center gap-3 mb-6 fade-in-up">
          <User className="w-5 h-5 text-orange-500" />
          <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>Profile & Analytics</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="border rounded-sm p-6 fade-in-up" style={{ background: '#111111', borderColor: '#262626' }} data-testid="profile-card">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto" style={{ background: 'rgba(255,85,0,0.1)', border: '2px solid rgba(255,85,0,0.3)' }}>
              <User className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-lg font-bold text-white text-center" style={{ fontFamily: 'Chivo, sans-serif' }}>{profile?.name}</h2>
            <p className="text-xs text-zinc-500 font-mono text-center mt-1">{profile?.role?.toUpperCase()}</p>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-mono">
                <Mail className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-400 text-xs">{profile?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm font-mono">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-400 text-xs">
                  Joined {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm font-mono">
                <Shield className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-zinc-400 text-xs">{profile?.total_scans || 0} total scans</span>
              </div>
            </div>
          </div>

          {/* Stats + Pie */}
          <div className="md:col-span-2 space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-3 gap-4 fade-in-up fade-in-up-delay-1">
              <div className="border rounded-sm p-4" style={{ background: '#111111', borderColor: '#262626' }}>
                <Activity className="w-4 h-4 text-orange-500 mb-2" />
                <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>{profile?.total_scans || 0}</p>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Total Scans</p>
              </div>
              <div className="border rounded-sm p-4" style={{ background: '#111111', borderColor: '#262626' }}>
                <ShieldAlert className="w-4 h-4 mb-2" style={{ color: '#ff3b30' }} />
                <p className="text-2xl font-bold" style={{ color: '#ff3b30', fontFamily: 'Chivo, sans-serif' }}>{profile?.phishing_detected || 0}</p>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Phishing</p>
              </div>
              <div className="border rounded-sm p-4" style={{ background: '#111111', borderColor: '#262626' }}>
                <ShieldCheck className="w-4 h-4 mb-2" style={{ color: '#33ff88' }} />
                <p className="text-2xl font-bold" style={{ color: '#33ff88', fontFamily: 'Chivo, sans-serif' }}>{profile?.legit_detected || 0}</p>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">Legitimate</p>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="border rounded-sm p-6 fade-in-up fade-in-up-delay-2" style={{ background: '#111111', borderColor: '#262626' }} data-testid="scan-distribution-chart">
              <h3 className="text-sm font-bold text-white mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>
                <BarChart3 className="w-4 h-4 text-orange-500 inline mr-2" />
                Scan Distribution
              </h3>
              {hasScans ? (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: '#1a1a1a', border: '1px solid #262626', borderRadius: '2px', fontFamily: 'JetBrains Mono', fontSize: '12px', color: '#fff' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-6 mt-2">
                    <span className="flex items-center gap-1.5 text-xs font-mono text-zinc-400">
                      <span className="w-2 h-2 rounded-full" style={{ background: '#ff3b30' }} /> Phishing
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-mono text-zinc-400">
                      <span className="w-2 h-2 rounded-full" style={{ background: '#33ff88' }} /> Legitimate
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-600 font-mono text-center py-10">No scan data yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Model Metrics */}
        {metrics && (
          <div className="border rounded-sm p-6 mt-6 fade-in-up fade-in-up-delay-3" style={{ background: '#111111', borderColor: '#262626' }} data-testid="model-metrics">
            <h3 className="text-sm font-bold text-white mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>
              <BarChart3 className="w-4 h-4 text-orange-500 inline mr-2" />
              ML Model Performance Comparison
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #262626', borderRadius: '2px', fontFamily: 'JetBrains Mono', fontSize: '12px', color: '#fff' }} />
                  <Bar dataKey="accuracy" fill="#ff5500" radius={[2, 2, 0, 0]} name="Accuracy %" />
                  <Bar dataKey="f1" fill="#33ff88" radius={[2, 2, 0, 0]} name="F1 Score %" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Metrics Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b" style={{ borderColor: '#262626' }}>
                    <th className="text-left py-2 text-zinc-500 font-bold">Model</th>
                    <th className="text-right py-2 text-zinc-500 font-bold">Accuracy</th>
                    <th className="text-right py-2 text-zinc-500 font-bold">Precision</th>
                    <th className="text-right py-2 text-zinc-500 font-bold">Recall</th>
                    <th className="text-right py-2 text-zinc-500 font-bold">F1</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(metrics).map(([name, m]) => (
                    <tr key={name} className="border-b" style={{ borderColor: '#1a1a1a' }}>
                      <td className="py-2 text-zinc-300">{name}</td>
                      <td className="py-2 text-right text-orange-500">{m.accuracy}%</td>
                      <td className="py-2 text-right text-zinc-400">{m.precision}%</td>
                      <td className="py-2 text-right text-zinc-400">{m.recall}%</td>
                      <td className="py-2 text-right" style={{ color: '#33ff88' }}>{m.f1_score}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
