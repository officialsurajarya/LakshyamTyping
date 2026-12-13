import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { Gamepad2, Trophy, Play } from 'lucide-react';
import api from '../services/api.js';
import { FALLBACK_GAMES_CATALOG } from '../games/gameRegistry.js';

const GamesPage = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/games');
        setGames(data.games?.length ? data.games : FALLBACK_GAMES_CATALOG);
      } catch {
        setGames(FALLBACK_GAMES_CATALOG);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="mb-1">
          <Gamepad2 size={28} className="text-primary me-2" />
          Typing Game Zone (10 Playable Games)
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
