import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Button, Badge, Toast, ToastContainer } from 'react-bootstrap';
import {
  Home,
  LayoutDashboard,
  GraduationCap,
  Keyboard,
  Timer,
  Gamepad2,
  Brain,
  BarChart3,
  Trophy,
  Medal,
  Flame,
  Award,
  Settings,
  Shield,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Menu,
  X,
  LogOut,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/academy', label: 'Typing Academy', icon: GraduationCap },
  { to: '/practice', label: 'Typing Practice', icon: Keyboard },
  { to: '/test', label: 'Speed Test', icon: Timer },
  { to: '/games', label: 'Game Zone', icon: Gamepad2 },
  { to: '/ai-tutor', label: 'AI Smart Tutor', icon: Brain },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/achievements', label: 'Achievements', icon: Medal },
  { to: '/challenges', label: 'Daily Challenges', icon: Flame },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/keyboard-center', label: 'Keyboard Center', icon: Keyboard },
  { to: '/profile', label: 'Profile & Settings', icon: Settings },
];

const AppLayout = ({ children }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const {
    theme,
    toggleTheme,
    typingLanguage,
    setTypingLanguage,
    soundEnabled,
    toggleSound,
    toasts,
    dismissToast,
  } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="tm-app-shell">
      {/* Sidebar */}
      <aside className={`tm-sidebar p-3 ${sidebarOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
          <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center rounded-3 text-white fw-bold"
              style={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #2563EB, #7C3AED)',
              }}
            >
              TM
            </div>
            <div>
              <div className="fw-bold tm-heading text-body lh-1">TypeMaster</div>
              <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                Bilingual Academy
              </small>
            </div>
          </Link>
          <Button
            variant="link"
            size="sm"
            className="d-lg-none text-muted p-0"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </Button>
        </div>

        <nav className="flex-grow-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `tm-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `tm-nav-link mt-2 border-top pt-2 ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Shield size={18} />
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        <div className="pt-3 mt-2 border-top">
          {isAuthenticated ? (
            <div className="d-flex align-items-center justify-content-between gap-2">
              <div className="d-flex align-items-center gap-2 overflow-hidden">
                <div
                  className="rounded-circle text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 34,
                    height: 34,
                    backgroundColor: user.avatarColor || '#2563EB',
                    fontSize: '0.85rem',
                  }}
                >
                  {user.displayName?.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-truncate">
                  <div className="small fw-semibold text-truncate">{user.displayName}</div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    Lvl {user.stats?.level || 1} • {user.stats?.totalXP || 0} XP
                  </div>
                </div>
              </div>
              <Button variant="outline-danger" size="sm" onClick={handleLogout} title="Logout">
                <LogOut size={15} />
              </Button>
            </div>
          ) : (
            <div className="d-grid gap-2">
              <Badge bg="secondary" className="py-1">
                Guest Mode Active
              </Badge>
              <Button as={Link} to="/login" variant="primary" size="sm">
                <LogIn size={14} className="me-1" /> Sign In / Save Progress
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="tm-main-content">
        <header className="tm-topbar d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <Button
              variant="outline-secondary"
              size="sm"
              className="d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>
            <span className="small text-muted d-none sm-inline d-md-inline">
              Learn Typing. Play Games. Become Faster.
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            {/* Bilingual Language Toggle */}
            <div className="btn-group btn-group-sm" role="group" aria-label="Typing language">
              <Button
                variant={typingLanguage === 'en' ? 'primary' : 'outline-primary'}
                onClick={() => setTypingLanguage('en')}
              >
                English
              </Button>
              <Button
                variant={typingLanguage === 'hi' ? 'primary' : 'outline-primary'}
                onClick={() => setTypingLanguage('hi')}
                className="font-hindi"
              >
                हिंदी
              </Button>
            </div>

            <Button
              variant="outline-secondary"
              size="sm"
              onClick={toggleSound}
              title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </Button>

            <Button
              variant="outline-secondary"
              size="sm"
              onClick={toggleTheme}
              title="Toggle light/dark theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
          </div>
        </header>

        <main className="p-3 p-md-4 flex-grow-1">{children}</main>
      </div>

      {/* Global Toast Container */}
      <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 2000 }}>
        {toasts.map((t) => (
          <Toast key={t.id} bg={t.variant} onClose={() => dismissToast(t.id)} autohide delay={3500}>
            <Toast.Body className={t.variant === 'warning' ? 'text-dark fw-medium' : 'text-white fw-medium'}>
              {t.message}
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </div>
  );
};

export default AppLayout;
