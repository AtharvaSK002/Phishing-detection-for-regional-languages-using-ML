import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, formatApiErrorDetail } from '../App';
import { ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/dashboard', { replace: true }); }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 grid-bg" style={{ background: '#050505' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8 fade-in-up">
          <Link to="/" className="inline-flex items-center gap-2 mb-6" data-testid="login-logo">
            <ShieldAlert className="w-8 h-8 text-orange-500" />
            <span className="font-bold text-white text-xl" style={{ fontFamily: 'Chivo, sans-serif' }}>SMS Guard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: 'Chivo, sans-serif' }}>Welcome Back</h1>
          <p className="text-zinc-500 text-sm font-mono mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="border rounded-sm p-6 space-y-5 fade-in-up fade-in-up-delay-1" style={{ background: '#111111', borderColor: '#262626' }} data-testid="login-form">
          {error && (
            <div className="border rounded-sm p-3 text-sm font-mono" style={{ background: 'rgba(255,59,48,0.1)', borderColor: 'rgba(255,59,48,0.3)', color: '#ff3b30' }} data-testid="login-error">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs font-bold uppercase tracking-wider font-mono">Email</Label>
            <Input
              data-testid="login-email-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="bg-black border-zinc-800 text-white placeholder:text-zinc-600 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-sm font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs font-bold uppercase tracking-wider font-mono">Password</Label>
            <div className="relative">
              <Input
                data-testid="login-password-input"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="bg-black border-zinc-800 text-white placeholder:text-zinc-600 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 rounded-sm font-mono pr-10"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-orange-500 transition-colors duration-200">
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            data-testid="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-black font-bold rounded-sm py-5 text-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                Authenticating...
              </span>
            ) : 'Sign In'}
          </Button>

          <p className="text-center text-sm text-zinc-500 font-mono">
            Don't have an account?{' '}
            <Link to="/signup" className="text-orange-500 hover:text-orange-400 transition-colors duration-200" data-testid="go-to-signup">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
