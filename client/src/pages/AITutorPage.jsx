import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Alert, Spinner, ButtonGroup } from 'react-bootstrap';
import { Brain, Sparkles, Target, RefreshCw, Shuffle } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import FullscreenTypingWrapper, {
  requestBrowserFullscreen,
  exitBrowserFullscreen,
} from '../components/FullscreenTypingWrapper.jsx';
import { pickRandomParagraph } from '../utils/datasets.js';

const LEVELS = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

const AITutorPage = () => {
  const { isAuthenticated, updateUserState } = useAuth();
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();

  const [isFullscreen, setIsFullscreen] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [drill, setDrill] = useState(null);
  const [drillMode, setDrillMode] = useState('paragraph'); // 'paragraph' | 'ai'
  const [level, setLevel] = useState('easy');
  const [paragraphState, setParagraphState] = useState(() =>
    pickRandomParagraph(typingLanguage, 'easy', -1)
  );
  const [loading, setLoading] = useState(false);

  const loadNewParagraph = useCallback(
    (lang = typingLanguage, lvl = level) => {
      setParagraphState((prev) => pickRandomParagraph(lang, lvl, prev.index));
    },
    [typingLanguage, level]
  );

  useEffect(() => {
    setParagraphState((prev) => pickRandomParagraph(typingLanguage, level, prev.index));
  }, [typingLanguage, level]);

  const runAnalysis = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [anaRes, drillRes] = await Promise.all([
        api.post('/ai/analyze', { language: typingLanguage }),
        api.post('/ai/generate-exercise', { language: typingLanguage }),
      ]);
      setAnalysis(anaRes.data.analysis);
      setDrill(drillRes.data.exercise);
    } catch {
      showToast('Could not load AI analysis.', 'warning');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, typingLanguage, showToast]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis]);

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      if (prev) exitBrowserFullscreen();
      else requestBrowserFullscreen();
      return !prev;
    });
  };

  const handleDrillComplete = async (metrics) => {
    try {
      const { data } = await api.post('/typing/results', {
        ...metrics,
        mode: 'ai_drill',
        practiceSubMode: drillMode === 'paragraph' ? `ai_paragraph_${level}` : 'ai_personalized',
      });
      if (data.user) updateUserState(data.user);
      showToast(`AI Drill Complete! +${data.xpEarned} XP. Refreshing analysis...`, 'success');
      runAnalysis();
      if (drillMode === 'paragraph') loadNewParagraph();
    } catch {
      showToast('Completed drill.', 'info');
    }
  };

  if (!isAuthenticated) {
    return (
      <Card className="p-5 text-center">
        <Brain size={44} className="text-primary mx-auto mb-3" />
        <h3>AI Smart Typing Tutor</h3>
        <p className="text-muted mx-auto mb-4" style={{ maxWidth: 540 }}>
          Sign in or register for free to unlock personalized weak-key detection, adaptive
          difficulty drills, error-bigram analysis, and bilingual English/Hindi AI coaching based on
          your real typing history.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Button as={Link} to="/register" variant="primary">
            Create Free Account
          </Button>
          <Button as={Link} to="/login" variant="outline-primary">
            Sign In
          </Button>
        </div>
      </Card>
    );
  }

  const activeDrillText =
    drillMode === 'paragraph' ? paragraphState.text : drill?.content || paragraphState.text;

  return (
    <FullscreenTypingWrapper
      isFullscreen={isFullscreen}
      onFullscreenChange={setIsFullscreen}
      title="AI Smart Learning & Tutor"
      toolbar={
        <>
          <ButtonGroup size="sm">
            {LEVELS.map((l) => (
              <Button
                key={l.key}
                variant={drillMode === 'paragraph' && level === l.key ? 'warning' : 'outline-secondary'}
                onClick={() => {
                  setDrillMode('paragraph');
                  setLevel(l.key);
                }}
              >
                {l.label}
              </Button>
            ))}
            <Button
              variant={drillMode === 'ai' ? 'primary' : 'outline-secondary'}
              onClick={() => setDrillMode('ai')}
            >
              AI Weak-Key Drill
            </Button>
          </ButtonGroup>

          <ButtonGroup size="sm">
            <Button
              variant={typingLanguage === 'en' ? 'primary' : 'outline-primary'}
              onClick={() => setTypingLanguage('en')}
            >
              EN
            </Button>
            <Button
              variant={typingLanguage === 'hi' ? 'primary' : 'outline-primary'}
              onClick={() => setTypingLanguage('hi')}
              className="font-hindi"
            >
              हिंदी
            </Button>
          </ButtonGroup>

          <Button
            size="sm"
            variant="outline-primary"
            onClick={() => (drillMode === 'paragraph' ? loadNewParagraph() : runAnalysis())}
            disabled={loading}
            className="d-flex align-items-center gap-1"
          >
            {drillMode === 'paragraph' ? (
              <>
                <Shuffle size={14} /> New Paragraph
              </>
            ) : (
              <>
                <RefreshCw size={14} /> Re-Analyze
              </>
            )}
          </Button>
        </>
      }
    >
      {loading && !analysis ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {analysis && (
            <Row className="g-3 mb-3">
              <Col lg={7}>
                <Card className="p-3 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="mb-0">
                      <Sparkles size={16} className="text-warning me-1" /> Coaching Summary
                    </h6>
                    <Badge bg="secondary">{analysis.provider}</Badge>
                  </div>
                  <p className={`small mb-2 ${typingLanguage === 'hi' ? 'font-hindi' : ''}`}>
                    {analysis.summary}
                  </p>
                  <ul className="small mb-0 ps-3">
                    {(analysis.recommendations || []).slice(0, 3).map((rec, i) => (
                      <li key={i} className={typingLanguage === 'hi' ? 'font-hindi' : ''}>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Col>

              <Col lg={5}>
                <Card className="p-3 h-100">
                  <h6 className="mb-2">
                    <Target size={16} className="text-danger me-1" /> Weak Keys &amp; Target
                  </h6>
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {analysis.weakKeys?.length ? (
                      analysis.weakKeys.map((wk) => (
                        <Badge key={wk.key} bg="danger" className="px-2 py-1 font-hindi">
                          {wk.key === ' ' ? 'SPACE' : wk.key} ({wk.errors})
                        </Badge>
                      ))
                    ) : (
                      <span className="small text-muted">
                        No weak keys detected yet — complete more sessions!
                      </span>
                    )}
                  </div>
                  <Alert variant="light" className="border small mb-0 py-2">
                    <strong>Level:</strong>{' '}
                    <span className="text-capitalize">{analysis.adaptiveDifficulty?.level}</span> •{' '}
                    <strong>Goal:</strong> {analysis.adaptiveDifficulty?.targetWPM} WPM /{' '}
                    {analysis.adaptiveDifficulty?.targetAccuracy}%
                  </Alert>
                </Card>
              </Col>
            </Row>
          )}

          <Card className="p-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
              <div className="d-flex align-items-center gap-2">
                <Badge bg={drillMode === 'paragraph' ? 'warning' : 'primary'} text={drillMode === 'paragraph' ? 'dark' : 'light'} className="text-capitalize">
                  {drillMode === 'paragraph' ? `${level} Paragraph` : 'AI Weak-Key Drill'}
                </Badge>
                <span className="small text-muted">
                  {drillMode === 'paragraph'
                    ? 'Randomly selected from 50 unique paragraphs'
                    : drill?.title}
                </span>
              </div>
            </div>
            <TypingEngine
              text={activeDrillText}
              language={typingLanguage}
              embeddedFullscreen
              externalFullscreen={isFullscreen}
              onExternalFullscreenToggle={handleToggleFullscreen}
              onComplete={handleDrillComplete}
              nextLabel={drillMode === 'paragraph' ? 'Next Random Paragraph' : 'Generate Next AI Drill'}
              onNext={() => (drillMode === 'paragraph' ? loadNewParagraph() : runAnalysis())}
            />
          </Card>
        </>
      )}
    </FullscreenTypingWrapper>
  );
};

export default AITutorPage;
