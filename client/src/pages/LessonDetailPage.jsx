import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button, Nav, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft, CheckCircle2, Gamepad2 } from 'lucide-react';
import api from '../services/api.js';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { saveGuestLessonCompletion } from '../utils/guestStorage.js';

const LessonDetailPage = () => {
  const { slug } = useParams();
  const { isAuthenticated, updateUserState } = useAuth();
  const { showToast } = useTheme();

  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/lessons/${slug}`);
        setLesson(data.lesson);
        setExercises(data.exercises || []);
        setCompletedIds((data.progress?.completedExerciseIds || []).map(String));
        setActiveIdx(0);
      } catch {
        setError('Unable to load this lesson.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const currentExercise = exercises[activeIdx];

  const handleExerciseComplete = async (metrics) => {
    if (!lesson || !currentExercise) return;
    if (!completedIds.includes(String(currentExercise._id))) {
      setCompletedIds((prev) => [...prev, String(currentExercise._id)]);
    }

    if (isAuthenticated) {
      try {
        const { data } = await api.post(`/lessons/${lesson._id}/complete`, {
          exerciseId: currentExercise._id,
          correctChars: metrics.correctChars,
          incorrectChars: metrics.incorrectChars,
          durationSeconds: metrics.durationSeconds,
        });
        if (data.user) updateUserState(data.user);
        showToast(data.message || 'Progress saved!', data.newlyCompleted ? 'success' : 'primary');
      } catch {
        showToast('Completed locally (server sync failed).', 'warning');
      }
    } else {
      saveGuestLessonCompletion(lesson.slug, metrics);
      showToast('Guest progress saved locally! Register to sync.', 'info');
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error || !lesson) {
    return <Alert variant="danger">{error || 'Lesson not found.'}</Alert>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div className="d-flex align-items-center gap-2">
          <Button as={Link} to="/academy" variant="outline-secondary" size="sm">
            <ArrowLeft size={15} className="me-1" /> Academy
          </Button>
          <Badge bg="primary">Level {lesson.levelNumber}</Badge>
          <h4 className={`mb-0 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>{lesson.title}</h4>
        </div>
        <Badge bg="warning" text="dark">
          Reward: +{lesson.xpReward} XP
        </Badge>
      </div>

      {/* Lesson Brief & Finger Guidance */}
      <Row className="g-3 mb-4">
        <Col lg={7}>
          <Card className="p-3 h-100">
            <h6 className="mb-2">Objectives &amp; Instructions</h6>
            <p className={`small text-muted mb-2 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>
              {lesson.description}
            </p>
            <ul className="small mb-0 ps-3">
              {(lesson.objectives || []).map((obj, i) => (
                <li key={i} className={lesson.language === 'hi' ? 'font-hindi' : ''}>{obj}</li>
              ))}
            </ul>
          </Card>
        </Col>
        <Col lg={5}>
          <Card className="p-3 h-100">
            <h6 className="mb-2">Finger Placement &amp; Mini-Games</h6>
            <div className="small mb-2">
              {(lesson.fingerGuidance || []).slice(0, 3).map((fg, i) => (
                <div key={i} className="mb-1">
                  <strong>{fg.finger}:</strong> <span className="text-muted">{fg.tip}</span>
                </div>
              ))}
            </div>
            <div className="d-flex flex-wrap gap-2 mt-2">
              {(lesson.relatedGameSlugs || []).map((gSlug) => (
                <Button key={gSlug} as={Link} to={`/games/${gSlug}`} size="sm" variant="outline-primary">
                  <Gamepad2 size={14} className="me-1" /> Play {gSlug.replace(/-/g, ' ')}
                </Button>
              ))}
            </div>
          </Card>
        </Col>
      </Row>

      {/* Exercise Step Selector */}
      <Nav variant="pills" className="mb-3 gap-2">
        {exercises.map((ex, idx) => {
          const done = completedIds.includes(String(ex._id));
          return (
            <Nav.Item key={ex._id}>
              <Nav.Link
                active={idx === activeIdx}
                onClick={() => setActiveIdx(idx)}
                className="d-flex align-items-center gap-1"
              >
                {done && <CheckCircle2 size={14} />}
                <span>
                  {idx + 1}. {ex.title}
                </span>
              </Nav.Link>
            </Nav.Item>
          );
        })}
      </Nav>

      {/* Active Typing Exercise */}
      {currentExercise && (
        <Card className="p-4">
          <TypingEngine
            text={currentExercise.content}
            language={lesson.language}
            title={currentExercise.title}
            subtitle={currentExercise.instructions}
            onComplete={handleExerciseComplete}
            nextLabel={activeIdx < exercises.length - 1 ? 'Next Exercise →' : 'Back to Academy'}
            onNext={() => {
              if (activeIdx < exercises.length - 1) setActiveIdx((i) => i + 1);
            }}
          />
        </Card>
      )}
    </div>
  );
};

export default LessonDetailPage;
