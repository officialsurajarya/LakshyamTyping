import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button, Nav, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2, BookOpen, Hand, Keyboard } from 'lucide-react';
import api from '../services/api.js';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import InteractiveFingerGuide from '../components/InteractiveFingerGuide.jsx';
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
  const [lessonStep, setLessonStep] = useState(0); // 0: Objectives & Instructions, 1: Finger Placement, 2: Typing Practice, 3: Mini-Games
  const [practiceFullscreen, setPracticeFullscreen] = useState(false);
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
        setLessonStep(0);
      } catch {
        setError('Unable to load this lesson.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const enterBrowserFullscreen = () => {
    try {
      if (!document.fullscreenElement && document.documentElement?.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Ignore browser gesture restrictions
    }
  };

  const exitBrowserFullscreen = () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
  };

  const goToLessonStep = (step) => {
    if (step === 2) {
      setPracticeFullscreen(true);
      enterBrowserFullscreen();
    } else {
      setPracticeFullscreen(false);
      exitBrowserFullscreen();
    }
    setLessonStep(step);
  };

  const togglePracticeFullscreen = () => {
    if (practiceFullscreen) {
      setPracticeFullscreen(false);
      exitBrowserFullscreen();
    } else {
      setPracticeFullscreen(true);
      enterBrowserFullscreen();
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setPracticeFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (lessonStep === 2) {
      setPracticeFullscreen(true);
      enterBrowserFullscreen();
    } else {
      setPracticeFullscreen(false);
      exitBrowserFullscreen();
    }
  }, [lessonStep]);

  useEffect(() => () => exitBrowserFullscreen(), []);

  useEffect(() => {
    if (lessonStep !== 0 && lessonStep !== 1) return undefined;
    const handleKeyDown = (e) => {
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
        return;
      }
      e.preventDefault();
      goToLessonStep(lessonStep === 0 ? 1 : 2);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lessonStep]);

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

  const steps = [
    { key: 'instructions', label: '1. Objectives & Instructions', icon: BookOpen },
    { key: 'fingers', label: '2. Finger Placement', icon: Hand },
    { key: 'typing', label: '3. Typing Practice', icon: Keyboard },
    { key: 'games', label: '4. Mini-Games', icon: Gamepad2 },
  ];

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
        <div className="d-flex align-items-center gap-2">
          <Badge bg="secondary">
            {completedIds.length}/{exercises.length} Exercises Done
          </Badge>
          <Badge bg="warning" text="dark">
            Reward: +{lesson.xpReward} XP
          </Badge>
        </div>
      </div>

      {/* Step-by-Step Lesson Navigation */}
      <Nav variant="pills" className="mb-3 gap-2 flex-wrap">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <Nav.Item key={s.key}>
              <Nav.Link
                active={lessonStep === idx}
                onClick={() => goToLessonStep(idx)}
                className="d-flex align-items-center gap-1 py-1 px-3 small fw-semibold"
              >
                <Icon size={14} />
                <span>{s.label}</span>
              </Nav.Link>
            </Nav.Item>
          );
        })}
      </Nav>

      {/* Step 1: Objectives & Instructions */}
      {lessonStep === 0 && (
        <Card className="p-4">
          <div className="d-flex align-items-center gap-2 mb-2">
            <BookOpen size={20} className="text-primary" />
            <h5 className="mb-0">Objectives &amp; Instructions</h5>
          </div>
          <p className={`text-muted mb-3 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>
            {lesson.description}
          </p>

          <Row className="g-3 mb-4">
            <Col md={6}>
              <div className="p-3 rounded-3 border h-100">
                <h6 className="mb-2">What You Will Learn</h6>
                <ul className="small mb-0 ps-3">
                  {(lesson.objectives || []).map((obj, i) => (
                    <li key={i} className={`mb-1 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>{obj}</li>
                  ))}
                </ul>
              </div>
            </Col>
            <Col md={6}>
              <div className="p-3 rounded-3 border h-100">
                <h6 className="mb-2">How to Practice</h6>
                <ol className="small mb-0 ps-3">
                  {(lesson.instructions || []).map((inst, i) => (
                    <li key={i} className={`mb-1 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>{inst}</li>
                  ))}
                </ol>
              </div>
            </Col>
          </Row>

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <Button variant="outline-secondary" size="sm" onClick={() => goToLessonStep(2)}>
              Skip to Typing Practice
            </Button>
            <Button variant="primary" onClick={() => goToLessonStep(1)}>
              Next: Finger Placement <ArrowRight size={16} className="ms-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Finger Placement */}
      {lessonStep === 1 && (
        <Card className="p-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <Hand size={20} className="text-primary" />
                <h5 className="mb-0">Interactive Finger Placement Guide</h5>
              </div>
              <p className="text-muted small mb-0">
                Color-matched keyboard &amp; dual-hand guide — hover, click, or press any key to see its assigned finger.
              </p>
            </div>
            {(lesson.targetKeys || []).length > 0 && (
              <div className="d-flex align-items-center flex-wrap gap-1">
                <span className="small fw-semibold text-muted me-1">Target Keys:</span>
                {lesson.targetKeys.map((k, i) => (
                  <Badge key={i} bg="light" text="dark" className="border px-2 py-1 font-mono-typing">
                    {k === ' ' ? 'Space' : k}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="mb-4">
            <InteractiveFingerGuide
              targetKeys={lesson.targetKeys}
              fingerGuidance={lesson.fingerGuidance}
            />
          </div>

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <Button variant="outline-secondary" onClick={() => goToLessonStep(0)}>
              <ArrowLeft size={16} className="me-1" /> Back
            </Button>
            <Button variant="primary" onClick={() => goToLessonStep(2)}>
              Start Typing Practice <ArrowRight size={16} className="ms-1" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Typing Practice (Full-Screen or Normal with Left Navigation) */}
      {lessonStep === 2 && (
        <div
          style={
            practiceFullscreen
              ? {
                  position: 'fixed',
                  inset: 0,
                  zIndex: 1080,
                  backgroundColor: 'var(--tm-bg)',
                  overflowY: 'auto',
                  padding: '10px 20px 20px',
                }
              : undefined
          }
        >
          <div className="w-100">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
              <Button variant="outline-secondary" size="sm" className="text-nowrap" onClick={() => goToLessonStep(1)}>
                <ArrowLeft size={14} className="me-1" /> Back
              </Button>

              <Nav variant="pills" className="gap-1 flex-nowrap overflow-auto">
                {exercises.map((ex, idx) => {
                  const done = completedIds.includes(String(ex._id));
                  return (
                    <Nav.Item key={ex._id}>
                      <Nav.Link
                        active={idx === activeIdx}
                        onClick={() => setActiveIdx(idx)}
                        title={ex.title}
                        className="d-flex align-items-center gap-1 py-1 px-2 text-nowrap"
                        style={{ fontSize: '0.78rem' }}
                      >
                        {done && <CheckCircle2 size={13} />}
                        <span
                          className="text-truncate"
                          style={{ maxWidth: 185 }}
                        >
                          {idx + 1}. {ex.title}
                        </span>
                      </Nav.Link>
                    </Nav.Item>
                  );
                })}
              </Nav>

              <Button variant="outline-primary" size="sm" className="text-nowrap" onClick={() => goToLessonStep(3)}>
                Mini-Games <ArrowRight size={14} className="ms-1" />
              </Button>
            </div>

            {currentExercise && (
              <Card className="p-4">
                <TypingEngine
                  text={currentExercise.content}
                  language={lesson.language}
                  title={currentExercise.title}
                  subtitle={currentExercise.instructions}
                  displayMode="keycaps"
                  embeddedFullscreen
                  externalFullscreen={practiceFullscreen}
                  onExternalFullscreenToggle={togglePracticeFullscreen}
                  onComplete={handleExerciseComplete}
                  nextLabel={
                    activeIdx < exercises.length - 1 ? 'Next Exercise →' : 'Continue to Mini-Games →'
                  }
                  onNext={() => {
                    if (activeIdx < exercises.length - 1) setActiveIdx((i) => i + 1);
                    else goToLessonStep(3);
                  }}
                />
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Step 4: Mini-Games */}
      {lessonStep === 3 && (
        <Card className="p-4">
          <div className="d-flex align-items-center gap-2 mb-2">
            <Gamepad2 size={20} className="text-primary" />
            <h5 className="mb-0">Practice with Mini-Games</h5>
          </div>
          <p className="text-muted small mb-4">
            Reinforce the keys from <strong>{lesson.title}</strong> with these recommended games.
          </p>

          <Row className="g-3 mb-4">
            {(lesson.relatedGameSlugs || []).map((gSlug) => (
              <Col md={6} key={gSlug}>
                <Card className="p-3 h-100 border">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold text-capitalize">{gSlug.replace(/-/g, ' ')}</div>
                      <div className="small text-muted">Arcade drill for this lesson</div>
                    </div>
                    <Button as={Link} to={`/games/${gSlug}`} size="sm" variant="primary">
                      <Gamepad2 size={14} className="me-1" /> Play
                    </Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>

          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <Button variant="outline-secondary" onClick={() => setLessonStep(2)}>
              <ArrowLeft size={16} className="me-1" /> Back to Typing
            </Button>
            <Button as={Link} to="/academy" variant="success">
              Back to Typing Academy
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default LessonDetailPage;
