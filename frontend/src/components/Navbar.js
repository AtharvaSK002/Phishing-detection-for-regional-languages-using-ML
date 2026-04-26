import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { ShieldAlert, LayoutDashboard, History, User, LogOut } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function Navbar() {
  const { logout } = useAuth();
  const location = useLocation();

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/history', label: 'History', icon: History },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: 'rgba(5,5,5,0.85)', backdropFilter: 'blur(20px)', borderColor: 'rgba(255,255,255,0.06)' }} data-testid="app-navbar">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2" data-testid="navbar-logo">
          <ShieldAlert className="w-5 h-5 text-orange-500" />
          <span className="font-bold text-white text-sm" style={{ fontFamily: 'Chivo, sans-serif' }}>SMS Guard</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map(l => (
            <Link key={l.to} to={l.to} data-testid={`nav-${l.label.toLowerCase()}`}>
              <Button variant="ghost" className={`rounded-sm text-xs font-mono gap-1.5 h-8 px-3 transition-all duration-200 ${isActive(l.to) ? 'text-orange-500 bg-orange-500/10' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}>
                <l.icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{l.label}</span>
              </Button>
            </Link>
          ))}
          <Button
            data-testid="logout-btn"
            variant="ghost"
            onClick={logout}
            className="rounded-sm text-xs font-mono gap-1.5 h-8 px-3 text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200 ml-2"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
