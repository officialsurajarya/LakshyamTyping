import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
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
  { to: '/practice', label: 'Practice & Speed Test', icon: Timer },
  { to: '/games', label: 'Game Zone', icon: Gamepad2 },
  { to: '/ai-tutor', label: 'AI Smart Tutor', icon: Brain },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/keyboard-center', label: 'Keyboard Center', icon: Keyboard },
  { to: '/profile', label: 'Profile & Settings', icon: Settings },
];

const ROUTE_TITLES = {
  '/': 'Lakshyam Typing — Type Faster • Learn Better • Improve Together',
  '/home': 'Lakshyam Typing — Type Faster • Learn Better • Improve Together',
  '/dashboard': 'Dashboard | Lakshyam Typing',
  '/academy': 'Typing Academy | Lakshyam Typing',
  '/practice': 'Practice & Speed Test | Lakshyam Typing',
  '/test': 'Practice & Speed Test | Lakshyam Typing',
  '/games': 'Game Zone | Lakshyam Typing',
  '/ai-tutor': 'AI Smart Tutor | Lakshyam Typing',
  '/analytics': 'Analytics | Lakshyam Typing',
  '/leaderboard': 'Leaderboard | Lakshyam Typing',
  '/certificates': 'Certificates | Lakshyam Typing',
  '/keyboard-center': 'Keyboard Center | Lakshyam Typing',
  '/profile': 'Profile & Settings | Lakshyam Typing',
  '/login': 'Sign In | Lakshyam Typing',
  '/register': 'Create Account | Lakshyam Typing',
  '/admin': 'Admin Control Center | Lakshyam Typing',
};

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
  const location = useLocation();

  useEffect(() => {
    const exact = ROUTE_TITLES[location.pathname];
    if (exact) {
      document.title = exact;
    } else if (location.pathname.startsWith('/academy/')) {
      document.title = 'Lesson Practice | Lakshyam Typing';
    } else if (location.pathname.startsWith('/games/')) {
      document.title = 'Play Typing Game | Lakshyam Typing';
    } else {
      document.title = 'Lakshyam Typing — Type Faster • Learn Better • Improve Together';
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="tm-app-shell">
      {/* Sidebar */}
      <aside className={`tm-sidebar p-3 ${sidebarOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
          <Link to={isAuthenticated ? '/home' : '/'} className="text-decoration-none d-flex align-items-center gap-2">
            <img
              src={`${import.meta.env.BASE_URL}lakshyam-logo.jpg`}
              alt="Lakshyam Typing"
              className="rounded-3 object-fit-cover border"
              style={{ width: 40, height: 40 }}
            />
            <div>
              <div className="fw-bold tm-heading text-body lh-1">Lakshyam Typing</div>
              <small className="text-muted" style={{ fontSize: '0.68rem' }}>
                Type Faster • Learn Better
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
            const targetPath = item.to === '/' && isAuthenticated ? '/home' : item.to;
            return (
              <NavLink
                key={item.to}
                to={targetPath}
                end={targetPath === '/' || targetPath === '/home'}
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
            <span className="small text-muted d-none sm-inline d-md-inline fw-medium">
              Type Faster • Learn Better • Improve Together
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

        {/* Simple Brand & Developer Copyright Footer */}
        <footer className="border-top px-3 px-md-4 py-2 mt-auto">
          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-muted">
            <div>
              © {new Date().getFullYear()} <strong className="text-body">Lakshyam Typing</strong>
            </div>
            <div>
              Developed by:{' '}
              <a
                href="https://officialsurajarya.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="fw-semibold text-decoration-none"
              >
                Suraj Arya
              </a>
            </div>
          </div>
        </footer>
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
