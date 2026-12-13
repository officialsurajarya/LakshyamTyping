import React from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge } from 'react-bootstrap';
import {
  GraduationCap,
  Gamepad2,
  Brain,
  BarChart3,
  Award,
  Keyboard,
  ArrowRight,
  Zap,
  Globe,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const FEATURES = [
  {
    icon: GraduationCap,
    title: '10-Level Bilingual Academy',
    desc: 'Structured English (QWERTY) and Hindi (Devanagari InScript & IME) progressions from home row to 60+ WPM.',
    to: '/academy',
    color: '#2563EB',
  },
  {
    icon: Gamepad2,
    title: '10 Playable Typing Games',
    desc: 'Falling Letters, Keyboard Defender, Type Racer, Bubble Typing, Survival Typing, Number Ninja & more.',
    to: '/games',
    color: '#7C3AED',
  },
  {
    icon: Brain,
    title: 'AI Smart Typing Tutor',
    desc: 'Detects weak keys and error bigrams, adapts difficulty automatically, and builds personalized drills.',
    to: '/ai-tutor',
    color: '#16A34A',
  },
  {
    icon: BarChart3,
    title: 'Pro Performance Analytics',
    desc: 'Track WPM growth, accuracy curves, daily practice duration, and English vs. Hindi comparisons.',
    to: '/analytics',
    color: '#F59E0B',
  },
  {
    icon: Keyboard,
    title: 'Interactive Virtual Keyboard',
    desc: 'Color-coded finger assignments, Shift demonstrations, and Devanagari InScript layout mapping.',
    to: '/keyboard-center',
    color: '#0EA5E9',
  },
  {
    icon: Award,
    title: 'Verified PDF Certificates',
    desc: 'Earn tamper-resistant certificates with unique verification IDs when you graduate or hit speed milestones.',
    to: '/certificates',
    color: '#EC4899',
  },
];

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const { setTypingLanguage } = useTheme();
  const isDesktopApp =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || Boolean(window.electronAuth));
  const desktopDownloadUrl =
    import.meta.env.VITE_DESKTOP_DOWNLOAD_URL ||
    'https://github.com/officialsurajarya/TypingMaster/releases/latest/download/Lakshyam-Typing-Setup-1.0.0.exe';

  return (
    <div>
      {/* Hero Banner */}
      <section className="tm-gradient-hero p-4 p-md-5 mb-4">
        <Row className="align-items-center g-4">
          <Col lg={7}>
            <Badge bg="warning" text="dark" className="mb-3 px-3 py-2 rounded-pill fw-semibold">
              <Globe size={14} className="me-1" /> Lakshyam Typing • English + हिंदी
            </Badge>
            <h1 className="display-5 fw-bold mb-3">
              Type Faster • Learn Better • Improve Together
            </h1>
            <p className="lead opacity-90 mb-4">
              Master touch typing across 12 structured English &amp; Hindi academy levels, 10 arcade
              typing games, real-time analytics, and an AI tutor that targets your exact weak keys.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to="/academy" variant="light" size="lg" className="fw-semibold">
                Start Learning Free <ArrowRight size={18} className="ms-1" />
              </Button>
              <Button as={Link} to="/test" variant="outline-light" size="lg">
                <Zap size={18} className="me-1" /> Take 1-Min Speed Test
              </Button>
              {!isAuthenticated && (
                <Button as={Link} to="/register" variant="warning" size="lg" className="fw-semibold">
                  Create Free Account
                </Button>
              )}
              {!isDesktopApp && (
                <Button
                  as="a"
                  href={desktopDownloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  download="Lakshyam-Typing-Setup-1.0.0.exe"
                  variant="outline-light"
                  size="lg"
                  className="fw-semibold"
                >
                  <Download size={18} className="me-1" /> Download Desktop App (.exe)
                </Button>
              )}
            </div>
          </Col>
          <Col lg={5}>
            <Card className="p-4 text-body border-0 shadow-lg">
              <h5 className="mb-3">Choose Your Typing Track</h5>
              <div className="d-grid gap-3">
                <Link
                  to="/academy"
                  onClick={() => setTypingLanguage('en')}
                  className="text-decoration-none p-3 rounded-3 border d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold text-primary">English Typing Academy</div>
                    <div className="small text-muted">12 Levels • QWERTY • A-Z, Shift, Numbers &amp; Pro</div>
                  </div>
                  <ArrowRight size={18} className="text-primary" />
                </Link>
                <Link
                  to="/academy"
                  onClick={() => setTypingLanguage('hi')}
                  className="text-decoration-none p-3 rounded-3 border d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold text-success font-hindi">हिंदी टाइपिंग अकादमी</div>
                    <div className="small text-muted">12 Levels • स्वर, व्यंजन, मात्राएँ, संयुक्ताक्षर</div>
                  </div>
                  <ArrowRight size={18} className="text-success" />
                </Link>
                <Link
                  to="/games"
                  className="text-decoration-none p-3 rounded-3 border d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="fw-bold" style={{ color: '#7C3AED' }}>Typing Game Zone</div>
                    <div className="small text-muted">10 Arcade Games • Playable as Guest or Registered</div>
                  </div>
                  <ArrowRight size={18} style={{ color: '#7C3AED' }} />
                </Link>
              </div>
            </Card>
          </Col>
        </Row>
      </section>

      {/* Feature Grid */}
      <Row className="g-3 mb-4">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <Col md={6} lg={4} key={f.title}>
              <Card className="h-100 p-4 tm-stat-card">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3 text-white"
                  style={{ width: 44, height: 44, backgroundColor: f.color }}
                >
                  <Icon size={22} />
                </div>
                <h5 className="mb-2">{f.title}</h5>
                <p className="text-muted small flex-grow-1">{f.desc}</p>
                <Link to={f.to} className="small fw-semibold text-decoration-none">
                  Explore module <ArrowRight size={14} />
                </Link>
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
};

export default HomePage;
