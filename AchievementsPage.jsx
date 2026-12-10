import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Badge, Spinner } from 'react-bootstrap';
import { Award, Lock, CheckCircle2 } from 'lucide-react';
import api from '../services/api.js';

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/achievements')
      .then((res) => setAchievements(res.data.achievements || []))
      .catch(() => setAchievements([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">Achievements &amp; Rewards</h2>
          <p className="text-muted small mb-0">
            All badges and unlockable themes are verified server-side from real typing performance.
          </p>
        </div>
        <Badge bg="primary" className="fs-6 px-3 py-2">
          {unlockedCount} / {achievements.length} Unlocked
        </Badge>
      </div>

      <Row className="g-3">
        {achievements.map((ach) => (
          <Col md={6} lg={4} key={ach._id}>
            <Card
              className={`p-4 h-100 ${ach.unlocked ? 'border-success' : 'opacity-75'}`}
            >
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: 42,
                    height: 42,
                    backgroundColor: ach.unlocked ? '#16A34A' : '#64748B',
                    color: '#fff',
                  }}
                >
                  {ach.unlocked ? <Award size={22} /> : <Lock size={20} />}
                </div>
                <Badge bg={ach.unlocked ? 'success' : 'secondary'}>+{ach.xpReward} XP</Badge>
              </div>
              <h6 className="mb-1 d-flex align-items-center gap-1">
                {ach.title}
                {ach.unlocked && <CheckCircle2 size={15} className="text-success" />}
              </h6>
              <p className="text-muted small mb-2">{ach.description}</p>
              {ach.unlockTheme && (
                <Badge bg="info" text="dark" className="align-self-start">
                  Unlocks "{ach.unlockTheme}" Theme
                </Badge>
              )}
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default AchievementsPage;
