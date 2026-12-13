import React, { useEffect, useState } from 'react';
import { Card, Table, Badge, ButtonGroup, Button, Spinner } from 'react-bootstrap';
import { Trophy } from 'lucide-react';
import api from '../services/api.js';

const CATEGORIES = [
  { key: 'overall_wpm', label: 'Overall WPM', endpoint: '/leaderboard?category=overall_wpm' },
  { key: 'weekly', label: 'Weekly WPM', endpoint: '/leaderboard/weekly' },
  { key: 'monthly', label: 'Monthly WPM', endpoint: '/leaderboard/monthly' },
  { key: 'accuracy', label: 'Accuracy', endpoint: '/leaderboard?category=accuracy' },
  { key: 'xp', label: 'Total XP', endpoint: '/leaderboard?category=xp' },
  { key: 'english', label: 'English', endpoint: '/leaderboard?category=english' },
  { key: 'hindi', label: 'Hindi (हिन्दी)', endpoint: '/leaderboard?category=hindi' },
  { key: 'games', label: 'Game Scores', endpoint: '/games/leaderboard' },
];

const LeaderboardPage = () => {
  const [active, setActive] = useState(CATEGORIES[0]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(active.endpoint)
      .then((res) => setRows(res.data.leaderboard || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <div>
      <div className="mb-4">
        <h2 className="mb-1">
          <Trophy size={26} className="text-warning me-2" />
          Global Leaderboard &amp; Competition
        </h2>
        <p className="text-muted small mb-0">
          Only verified results from registered accounts qualify for persistent rankings.
        </p>
      </div>

      <div className="mb-3 overflow-auto pb-1">
        <ButtonGroup size="sm">
          {CATEGORIES.map((c) => (
            <Button
              key={c.key}
              variant={active.key === c.key ? 'primary' : 'outline-primary'}
              onClick={() => setActive(c)}
            >
              {c.label}
            </Button>
          ))}
        </ButtonGroup>
      </div>

      <Card className="p-3">
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-5 text-muted">
            No ranked entries for this category yet. Complete a verified test or game to claim #1!
          </div>
        ) : (
          <div className="table-responsive">
            <Table hover className="align-middle mb-0">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Typist</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Language</th>
                  <th>Period / Game</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.rank}-${r.username}-${r.gameSlug || ''}`}>
                    <td>
                      <Badge bg={r.rank === 1 ? 'warning' : r.rank <= 3 ? 'primary' : 'secondary'}>
                        #{r.rank}
                      </Badge>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          className="rounded-circle text-white fw-bold d-flex align-items-center justify-content-center"
                          style={{
                            width: 30,
                            height: 30,
                            fontSize: '0.75rem',
                            backgroundColor: r.avatarColor || '#2563EB',
                          }}
                        >
                          {(r.displayName || r.username || 'U').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-semibold small">{r.displayName || r.username}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            @{r.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="fw-bold text-primary">
                      {active.key === 'xp'
                        ? `${r.score} XP`
                        : active.key === 'accuracy'
                        ? `${r.score}%`
                        : active.key === 'games'
                        ? `${r.score} pts`
                        : `${r.score} WPM`}
                    </td>
                    <td>{r.accuracy ?? 0}%</td>
                    <td className="text-uppercase small">{r.language || 'all'}</td>
                    <td className="small text-muted">{r.gameSlug || r.period || 'all-time'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default LeaderboardPage;
