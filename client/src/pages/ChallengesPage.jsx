import React, { useEffect, useState, useCallback } from 'react';
import { Row, Col, Card, Badge, Button, ProgressBar, Spinner } from 'react-bootstrap';
import { Flame, CheckCircle2, Clock } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const ChallengesPage = () => {
  const { isAuthenticated, updateUserState } = useAuth();
  const { showToast } = useTheme();
  const [challenges, setChallenges] = useState([]);
  const [resetAt, setResetAt] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/challenges');
      setChallenges(data.challenges || []);
      setResetAt(data.resetAtUTC || '');
    } catch {
      setChallenges([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleClaim = async (id) => {
    try {
      const { data } = await api.post(`/challenges/${id}/complete`);
      if (data.user) updateUserState(data.user);
      showToast(data.message, 'success');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not claim reward.', 'warning');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const daily = challenges.filter((c) => c.type === 'daily');
  const weekly = challenges.filter((c) => c.type === 'weekly');

  const renderList = (list) => (
    <Row className="g-3 mb-4">
      {list.map((ch) => {
        const pct = Math.min(100, Math.round((ch.progress / ch.targetValue) * 100));
        return (
          <Col md={6} lg={4} key={ch._id}>
            <Card className={`p-4 h-100 ${ch.completed ? 'border-success' : ''}`}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Badge bg={ch.type === 'weekly' ? 'secondary' : 'primary'} className="text-uppercase">
                  {ch.type}
                </Badge>
                <Badge bg="warning" text="dark">+{ch.xpReward} XP</Badge>
              </div>
              <h6 className="mb-1">{ch.title}</h6>
              <p className="text-muted small mb-3">{ch.description}</p>
              <div className="d-flex justify-content-between small mb-1">
                <span>Progress</span>
                <strong>
                  {ch.progress} / {ch.targetValue}
                </strong>
              </div>
              <ProgressBar
                now={pct}
                variant={ch.completed ? 'success' : 'primary'}
                style={{ height: 8 }}
                className="mb-3"
              />
              {isAuthenticated && ch.completed && !ch.xpClaimed ? (
                <Button size="sm" variant="success" onClick={() => handleClaim(ch._id)}>
                  Claim +{ch.xpReward} XP
                </Button>
              ) : ch.xpClaimed ? (
                <div className="small text-success fw-semibold">
                  <CheckCircle2 size={15} className="me-1" /> Reward Claimed
                </div>
              ) : (
                <div className="small text-muted">
                  {isAuthenticated ? 'Complete target to claim XP' : 'Sign in to track & claim XP'}
                </div>
              )}
            </Card>
          </Col>
        );
      })}
    </Row>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">
            <Flame size={26} className="text-warning me-2" />
            Daily &amp; Weekly Challenges
          </h2>
          <p className="text-muted small mb-0">
            Progress updates automatically as you complete lessons, speed tests, and games.
          </p>
        </div>
        {resetAt && (
          <Badge bg="light" text="dark" className="border px-3 py-2">
            <Clock size={14} className="me-1" /> Daily Reset (UTC): {new Date(resetAt).toUTCString().slice(17, 25)} UTC
          </Badge>
        )}
      </div>

      <h5 className="mb-3">Daily Missions</h5>
      {renderList(daily)}

      <h5 className="mb-3">Weekly Missions</h5>
      {renderList(weekly)}
    </div>
  );
};

export default ChallengesPage;
