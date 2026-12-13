import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button } from 'react-bootstrap';
import { Gamepad2, Trophy, Play } from 'lucide-react';
import api from '../services/api.js';
import { FALLBACK_GAMES_CATALOG } from '../games/gameRegistry.js';
import { loadGuestData } from '../utils/guestStorage.js';

const withLocalScores = (catalog) => {
  const localResults = loadGuestData().gameResults || [];
  const bestBySlug = {};
  for (const r of localResults) {
    const key = r.gameSlug || r.slug;
    if (!key) continue;
    bestBySlug[key] = Math.max(bestBySlug[key] || 0, r.score || 0);
  }
  return catalog.map((g) => ({
    ...g,
    userHighScore: Math.max(g.userHighScore || 0, bestBySlug[g.slug] || 0),
  }));
};

const GamesPage = () => {
  const [games, setGames] = useState(() => withLocalScores(FALLBACK_GAMES_CATALOG));

  useEffect(() => {
    let active = true;
    api
      .get('/games')
      .then(({ data }) => {
        if (active && data.games?.length) {
          setGames(withLocalScores(data.games));
        }
      })
      .catch(() => {
        // Offline / no-DB mode already initialized from FALLBACK_GAMES_CATALOG
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="mb-4">
        <h2 className="mb-1">
          <Gamepad2 size={28} className="text-primary me-2" />
          Typing Game Zone ({games.length} Playable Games)
        </h2>
        <p className="text-muted small mb-0">
          Each game uses its own dedicated gameplay engine, supports Easy/Medium/Hard difficulty,
          English &amp; Hindi modes, and awards verified XP.
        </p>
      </div>

      <Row className="g-3">
        {games.map((g) => (
          <Col md={6} lg={4} key={g.slug}>
            <Card className="h-100 p-4 tm-stat-card">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Badge style={{ backgroundColor: g.accentColor || '#2563EB' }}>
                  Game {String(g.number).padStart(2, '0')} • {g.category}
                </Badge>
                <Badge bg="light" text="dark" className="border">
                  Lesson {g.lessonLevel}
                </Badge>
              </div>
              <h5 className="mb-1">{g.name}</h5>
              <p className="text-muted small flex-grow-1">{g.shortDescription}</p>

              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <span className="small text-muted">
                  <Trophy size={14} className="text-warning me-1" />
                  Best: <strong>{g.userHighScore || 0}</strong>
                </span>
                <Button as={Link} to={`/games/${g.slug}`} variant="primary" size="sm">
                  <Play size={14} className="me-1" /> Play Now
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default GamesPage;
