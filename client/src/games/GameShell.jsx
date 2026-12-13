import React, { useEffect, useRef, useState } from 'react';
import { Card, Row, Col, Button, Badge, ButtonGroup } from 'react-bootstrap';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  ArrowLeft,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import {
  requestBrowserFullscreen,
  exitBrowserFullscreen,
} from '../components/FullscreenTypingWrapper.jsx';

const GameShell = ({
  gameMeta,
  status, // 'idle' | 'playing' | 'paused' | 'over'
  difficulty,
  onDifficultyChange,
  language,
  onLanguageChange,
  score,
  timeLeft,
  extraHud,
  onStart,
  onPauseToggle,
  onRestart,
  finalStats,
  children,
}) => {
  const { soundEnabled, toggleSound } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const prevStatusRef = useRef(status);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (status === 'playing' && prev !== 'playing' && prev !== 'paused') {
      setIsFullscreen(true);
      requestBrowserFullscreen();
    } else if (status === 'idle' || status === 'over') {
      setIsFullscreen(false);
      exitBrowserFullscreen();
    }
  }, [status]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      exitBrowserFullscreen();
    };
  }, []);

  const toggleFullscreen = () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      exitBrowserFullscreen();
    } else {
      setIsFullscreen(true);
      requestBrowserFullscreen();
    }
  };

  useEffect(() => {
    if (status !== 'idle') return undefined;
    const handleEnterStart = (e) => {
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
        return;
      }
      e.preventDefault();
      setIsFullscreen(true);
      requestBrowserFullscreen();
      onStart?.();
    };
    window.addEventListener('keydown', handleEnterStart);
    return () => window.removeEventListener('keydown', handleEnterStart);
  }, [status, onStart]);

  return (
    <div
      style={
        isFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 1080,
              backgroundColor: 'var(--tm-bg)',
              overflowY: 'auto',
              padding: '14px 24px 24px',
            }
          : undefined
      }
    >
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <Button as={Link} to="/games" variant="outline-secondary" size="sm">
            <ArrowLeft size={16} className="me-1" /> All Games
          </Button>
          <h4 className="mb-0">{gameMeta.name}</h4>
          <Badge bg="secondary">Lesson {gameMeta.lessonLevel}</Badge>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <ButtonGroup size="sm">
            {['easy', 'medium', 'hard'].map((d) => (
              <Button
                key={d}
                variant={difficulty === d ? 'primary' : 'outline-primary'}
                onClick={() => onDifficultyChange(d)}
                disabled={status === 'playing'}
                className="text-capitalize"
              >
                {d}
              </Button>
            ))}
          </ButtonGroup>

          <ButtonGroup size="sm">
            <Button
              variant={language === 'en' ? 'primary' : 'outline-secondary'}
              onClick={() => onLanguageChange('en')}
              disabled={status === 'playing'}
            >
              EN
            </Button>
            <Button
              variant={language === 'hi' ? 'primary' : 'outline-secondary'}
              onClick={() => onLanguageChange('hi')}
              disabled={status === 'playing'}
              className="font-hindi"
            >
              हिन्दी
            </Button>
          </ButtonGroup>

          <Button variant="outline-secondary" size="sm" onClick={toggleSound} title="Sound">
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </Button>
        </div>
      </div>

      {/* Live HUD */}
      <Row className="g-2 mb-3">
        <Col xs={6} md={3}>
          <Card className="p-2 text-center">
            <div className="small text-muted">Score</div>
            <div className="h4 fw-bold text-primary mb-0">{score}</div>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="p-2 text-center">
            <div className="small text-muted">Timer</div>
            <div className="h4 fw-bold mb-0">{timeLeft}s</div>
          </Card>
        </Col>
        <Col xs={12} md={4}>
          <Card className="p-2 text-center h-100 d-flex justify-content-center">
            {extraHud}
          </Card>
        </Col>
        <Col xs={12} md={2} className="d-flex align-items-center justify-content-end gap-1">
          {status === 'playing' || status === 'paused' ? (
            <Button size="sm" variant="warning" onClick={onPauseToggle}>
              {status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
            </Button>
          ) : null}
          <Button size="sm" variant="outline-primary" onClick={onRestart} title="Restart">
            <RotateCcw size={16} />
          </Button>
          {(status === 'playing' || status === 'paused') && (
            <Button
              size="sm"
              variant={isFullscreen ? 'primary' : 'outline-secondary'}
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </Button>
          )}
        </Col>
      </Row>

      {status === 'idle' && (
        <Card className="p-4 text-center">
          <h5 className="mb-2">{gameMeta.name}</h5>
          <p className="text-muted mb-3">{gameMeta.shortDescription}</p>
          <ul className="list-unstyled text-start mx-auto mb-4" style={{ maxWidth: 520 }}>
            {(gameMeta.instructions || []).map((inst, i) => (
              <li key={i} className="mb-1 small">
                • {inst}
              </li>
            ))}
          </ul>
          <div>
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                setIsFullscreen(true);
                requestBrowserFullscreen();
                onStart?.();
              }}
            >
              <Play size={18} className="me-1" /> Start Game
            </Button>
          </div>
        </Card>
      )}

      {(status === 'playing' || status === 'paused') && (
        <div className="position-relative">
          {children}
          {status === 'paused' && (
            <div
              className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center rounded-4"
              style={{ backgroundColor: 'rgba(15,23,42,0.78)', zIndex: 20, color: '#fff' }}
            >
              <h3 className="mb-3">Game Paused</h3>
              <Button variant="primary" onClick={onPauseToggle}>
                <Play size={18} className="me-1" /> Resume
              </Button>
            </div>
          )}
        </div>
      )}

      {status === 'over' && (
        <Card className="p-4 text-center border-primary">
          <Trophy size={42} className="text-warning mx-auto mb-2" />
          <h3 className="mb-1">Game Over!</h3>
          <p className="text-muted mb-3">Great round in {gameMeta.name}</p>
          <Row className="g-3 justify-content-center mb-4">
            <Col xs={6} sm={3}>
              <div className="p-3 rounded-3 bg-primary bg-opacity-10">
                <div className="small text-muted">Final Score</div>
                <div className="h3 fw-bold text-primary mb-0">{finalStats?.score ?? score}</div>
              </div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="p-3 rounded-3 bg-success bg-opacity-10">
                <div className="small text-muted">Accuracy</div>
                <div className="h3 fw-bold text-success mb-0">{finalStats?.accuracy ?? 100}%</div>
              </div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="p-3 rounded-3 bg-warning bg-opacity-10">
                <div className="small text-muted">Est. WPM</div>
                <div className="h3 fw-bold text-warning mb-0">{finalStats?.wpm ?? 0}</div>
              </div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="p-3 rounded-3 bg-secondary bg-opacity-10">
                <div className="small text-muted">XP Earned</div>
                <div className="h3 fw-bold mb-0">+{finalStats?.xpEarned ?? 40}</div>
              </div>
            </Col>
          </Row>
          <div className="d-flex justify-content-center gap-2">
            <Button variant="primary" onClick={onRestart}>
              <RotateCcw size={16} className="me-1" /> Play Again
            </Button>
            <Button as={Link} to="/games" variant="outline-secondary">
              Back to Game Zone
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default GameShell;
