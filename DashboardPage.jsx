import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, ProgressBar, Alert, Spinner } from 'react-bootstrap';
import {
  Flame,
  Zap,
  Target,
  Clock,
  GraduationCap,
  Gamepad2,
  BarChart3,
  Award,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { getGuestSummary } from '../utils/guestStorage.js';

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/dashboard/overview');
        if (data.success) setOverview(data.overview);
      } catch {
        // fallback handled below
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const guest = getGuestSummary();
  const stats = isAuthenticated ? overview?.user?.stats || user?.stats || {} : guest;
  const level = isAuthenticated ? stats.level || 1 : 1;
  const totalXP = isAuthenticated ? stats.totalXP || 0 : 0;
  const nextXP = overview?.nextLevelXP || 125;
  const xpPct = Math.min(100, Math.round((totalXP / Math.max(1, nextXP)) * 100));

  return (
    <div>
      {!isAuthenticated && (
        <Alert variant="warning" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span className="small">
            <strong>Guest Dashboard:</strong> Your stats are saved locally in this browser. Create a
            free account to sync across devices, join leaderboards, and import your guest history.
          </span>
          <Button as={Link} to="/register" size="sm" variant="primary">
            Register &amp; Sync
          </Button>
        </Alert>
      )}

      {/* Welcome Header */}
      <Card className="p-4 mb-4">
        <Row className="align-items-center g-3">
          <Col md={8} className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 60,
                height: 60,
                fontSize: '1.35rem',
                backgroundColor: isAuthenticated ? user?.avatarColor || '#2563EB' : '#64748B',
              }}
            >
              {isAuthenticated ? user?.displayName?.slice(0, 2).toUpperCase() : 'GU'}
            </div>
            <div className="flex-grow-1">
              <h3 className="mb-1">
                Welcome back, {isAuthenticated ? user?.displayName : 'Guest Typist'}!
              </h3>
              <div className="d-flex align-items-center gap-2 flex-wrap small text-muted mb-2">
                <Badge bg="primary">Level {level}</Badge>
                <span>{totalXP} XP</span>
                <span>•</span>
                <span>🔥 {stats.currentStreak || 0}-day streak</span>
              </div>
              <ProgressBar now={xpPct} variant="primary" style={{ height: 8, maxWidth: 340 }} />
            </div>
          </Col>
          <Col md={4} className="text-md-end">
            <Button as={Link} to="/academy" variant="primary" size="lg">
              Continue Learning <ArrowRight size={18} className="ms-1" />
            </Button>
          </Col>
        </Row>
      </Card>

      {/* KPI Row */}
      <Row className="g-3 mb-4">
        <Col xs={6} lg={3}>
          <Card className="p-3 tm-stat-card">
            <div className="d-flex justify-content-between text-muted small mb-1">
              <span>Best WPM</span>
              <Zap size={16} className="text-primary" />
            </div>
            <div className="h2 fw-bold text-primary mb-0">{stats.bestWPM || 0}</div>
            <div className="small text-muted">Latest: {overview?.currentWPM || guest.currentWPM || 0} WPM</div>
          </Card>
        </Col>
        <Col xs={6} lg={3}>
          <Card className="p-3 tm-stat-card">
            <div className="d-flex justify-content-between text-muted small mb-1">
              <span>Avg Accuracy</span>
              <Target size={16} className="text-success" />
            </div>
            <div className="h2 fw-bold text-success mb-0">{stats.averageAccuracy || 0}%</div>
            <div className="small text-muted">{stats.totalTests || 0} sessions logged</div>
          </Card>
        </Col>
        <Col xs={6} lg={3}>
          <Card className="p-3 tm-stat-card">
            <div className="d-flex justify-content-between text-muted small mb-1">
              <span>Practice Time</span>
              <Clock size={16} className="text-warning" />
            </div>
            <div className="h2 fw-bold mb-0">
              {Math.round((stats.totalPracticeSeconds || 0) / 60)}m
            </div>
            <div className="small text-muted">{stats.gamesPlayed || 0} games played</div>
          </Card>
        </Col>
        <Col xs={6} lg={3}>
          <Card className="p-3 tm-stat-card">
            <div className="d-flex justify-content-between text-muted small mb-1">
              <span>Lessons Done</span>
              <GraduationCap size={16} style={{ color: '#7C3AED' }} />
            </div>
            <div className="h2 fw-bold mb-0">{stats.lessonsCompleted || 0}</div>
            <div className="small text-muted">English &amp; Hindi tracks</div>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="g-2 mb-4">
        <Col xs={6} md>
          <Button as={Link} to="/academy" variant="outline-primary" className="w-100 py-2">
            <GraduationCap size={16} className="me-1" /> Continue Lesson
          </Button>
        </Col>
        <Col xs={6} md>
          <Button as={Link} to="/practice" variant="outline-success" className="w-100 py-2">
            Start Practice
          </Button>
        </Col>
        <Col xs={6} md>
          <Button as={Link} to="/test" variant="outline-warning" className="w-100 py-2">
            Take Speed Test
          </Button>
        </Col>
        <Col xs={6} md>
          <Button as={Link} to="/games" variant="outline-secondary" className="w-100 py-2">
            <Gamepad2 size={16} className="me-1" /> Play Game
          </Button>
        </Col>
        <Col xs={12} md>
          <Button as={Link} to="/analytics" variant="outline-info" className="w-100 py-2">
            <BarChart3 size={16} className="me-1" /> View Analytics
          </Button>
        </Col>
      </Row>

      {/* Bilingual Performance + Missions */}
      <Row className="g-3 mb-4">
        <Col lg={6}>
          <Card className="p-4 h-100">
            <h5 className="mb-3">Bilingual Performance</h5>
            <div className="mb-3">
              <div className="d-flex justify-content-between small mb-1">
                <span className="fw-semibold">English Typing Academy</span>
                <span>
                  {overview?.englishProgress?.lessonsCompleted || 0}/10 levels • Best:{' '}
                  <strong>{stats.bestEnglishWPM || 0} WPM</strong>
                </span>
              </div>
              <ProgressBar
                now={((overview?.englishProgress?.lessonsCompleted || 0) / 10) * 100}
                variant="primary"
                style={{ height: 10 }}
              />
            </div>
            <div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="fw-semibold font-hindi">हिंदी टाइपिंग अकादमी</span>
                <span>
                  {overview?.hindiProgress?.lessonsCompleted || 0}/10 levels • Best:{' '}
                  <strong>{stats.bestHindiWPM || 0} WPM</strong>
                </span>
              </div>
              <ProgressBar
                now={((overview?.hindiProgress?.lessonsCompleted || 0) / 10) * 100}
                variant="success"
                style={{ height: 10 }}
              />
            </div>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                <Flame size={18} className="text-warning me-1" /> Daily Missions
              </h5>
              <Link to="/challenges" className="small text-decoration-none">
                View All
              </Link>
            </div>
            {overview?.dailyMissions?.length ? (
              overview.dailyMissions.map((m) => (
                <div key={m._id} className="mb-2">
                  <div className="d-flex justify-content-between small">
                    <span>{m.title}</span>
                    <Badge bg={m.completed ? 'success' : 'secondary'}>
                      {m.progress}/{m.targetValue} (+{m.xpReward} XP)
                    </Badge>
                  </div>
                  <ProgressBar
                    now={Math.min(100, (m.progress / m.targetValue) * 100)}
                    variant={m.completed ? 'success' : 'primary'}
                    style={{ height: 6 }}
                    className="mt-1"
                  />
                </div>
              ))
            ) : (
              <p className="text-muted small mb-0">
                Sign in and complete a typing session or game to track daily missions and claim XP!
              </p>
            )}
          </Card>
        </Col>
      </Row>

      {/* Recent Activity & Achievements */}
      <Row className="g-3">
        <Col lg={7}>
          <Card className="p-4 h-100">
            <h5 className="mb-3">Recent Activity</h5>
            {overview?.recentActivities?.length ? (
              <div className="list-group list-group-flush">
                {overview.recentActivities.map((act) => (
                  <div
                    key={act._id}
                    className="list-group-item bg-transparent px-0 d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <div className="fw-semibold small">{act.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {act.summary}
                      </div>
                    </div>
                    {act.xpEarned > 0 && <Badge bg="primary">+{act.xpEarned} XP</Badge>}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">
                No recent sessions yet. Start Level 1 or take a 1-minute speed test!
              </p>
            )}
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                <Award size={18} className="text-warning me-1" /> Recent Achievements
              </h5>
              <Link to="/achievements" className="small text-decoration-none">
                All Badges
              </Link>
            </div>
            {overview?.recentAchievements?.length ? (
              overview.recentAchievements.map((ua) => (
                <div key={ua._id} className="d-flex align-items-center gap-2 mb-2 p-2 rounded-3 border">
                  <Badge bg="warning" text="dark">★</Badge>
                  <div>
                    <div className="small fw-semibold">{ua.achievementId?.title}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {ua.achievementId?.description}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted small mb-0">
                Complete your first lesson or hit 10+ WPM to unlock your first badge!
              </p>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
