import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Button, Badge, Alert, Spinner, ButtonGroup } from 'react-bootstrap';
import { Brain, Sparkles, Target, RefreshCw } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import TypingEngine from '../typing-engine/TypingEngine.jsx';

const AITutorPage = () => {
  const { isAuthenticated, updateUserState } = useAuth();
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();
  const [analysis, setAnalysis] = useState(null);
  const [drill, setDrill] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const handleDrillComplete = async (metrics) => {
    try {
      const { data } = await api.post('/typing/results', {
        ...metrics,
        mode: 'ai_drill',
        practiceSubMode: 'ai_personalized',
      });
      if (data.user) updateUserState(data.user);
      showToast(`AI Drill Complete! +${data.xpEarned} XP. Refreshing analysis...`, 'success');
      runAnalysis();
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
          <Button as={Link} to="/register" variant="primary">Create Free Account</Button>
          <Button as={Link} to="/login" variant="outline-primary">Sign In</Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">
            <Brain size={28} className="text-primary me-2" />
            AI Smart Learning &amp; Personalized Tutor
          </h2>
          <p className="text-muted small mb-0">
            Grounded strictly in your verified typing sessions — never invents stats.
          </p>
        </div>
        <div className="d-flex gap-2">
          <ButtonGroup size="sm">
            <Button
              variant={typingLanguage === 'en' ? 'primary' : 'outline-primary'}
              onClick={() => setTypingLanguage('en')}
            >
              English
            </Button>
            <Button
              variant={typingLanguage === 'hi' ? 'primary' : 'outline-primary'}
              onClick={() => setTypingLanguage('hi')}
              className="font-hindi"
            >
              हिंदी
            </Button>
          </ButtonGroup>
          <Button size="sm" variant="outline-secondary" onClick={runAnalysis} disabled={loading}>
            <RefreshCw size={15} className="me-1" /> Re-Analyze
          </Button>
        </div>
      </div>

      {loading && !analysis ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          {analysis && (
            <Row className="g-3 mb-4">
              <Col lg={7}>
                <Card className="p-4 h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h5 className="mb-0">
                      <Sparkles size={18} className="text-warning me-1" /> Coaching Summary
                    </h5>
                    <Badge bg="secondary">{analysis.provider}</Badge>
                  </div>
                  <p className={`mb-3 ${typingLanguage === 'hi' ? 'font-hindi' : ''}`}>
                    {analysis.summary}
                  </p>
                  <h6 className="small text-uppercase text-muted">Recommended Next Steps</h6>
                  <ul className="small mb-0 ps-3">
                    {(analysis.recommendations || []).map((rec, i) => (
                      <li key={i} className={`mb-1 ${typingLanguage === 'hi' ? 'font-hindi' : ''}`}>
                        {rec}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Col>

              <Col lg={5}>
                <Card className="p-4 h-100">
                  <h5 className="mb-3">
                    <Target size={18} className="text-danger me-1" /> Weak Keys &amp; Adaptive Target
                  </h5>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {analysis.weakKeys?.length ? (
                      analysis.weakKeys.map((wk) => (
                        <Badge key={wk.key} bg="danger" className="px-2 py-1 font-hindi">
                          {wk.key === ' ' ? 'SPACE' : wk.key} ({wk.errors} err)
                        </Badge>
                      ))
                    ) : (
                      <span className="small text-muted">
                        No weak keys detected yet — complete more sessions!
                      </span>
                    )}
                  </div>
                  <Alert variant="light" className="border small mb-0">
                    <div>
                      <strong>Adaptive Level:</strong>{' '}
                      <span className="text-capitalize">{analysis.adaptiveDifficulty?.level}</span>
                    </div>
                    <div>
                      <strong>Target Speed:</strong> {analysis.adaptiveDifficulty?.targetWPM} WPM
                    </div>
                    <div>
                      <strong>Target Accuracy:</strong> {analysis.adaptiveDifficulty?.targetAccuracy}%
                    </div>
                  </Alert>
                </Card>
              </Col>
            </Row>
          )}

          {drill && (
            <Card className="p-4">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h5 className={`mb-0 ${drill.language === 'hi' ? 'font-hindi' : ''}`}>
                    {drill.title}
                  </h5>
                  <small className="text-muted">
                    Adaptive difficulty: {drill.difficulty} • Goal: {drill.targetWPM} WPM / {drill.targetAccuracy}% accuracy
                  </small>
                </div>
                <Button size="sm" variant="outline-primary" onClick={runAnalysis}>
                  Generate Fresh Drill
                </Button>
              </div>
              <TypingEngine
                text={drill.content}
                language={drill.language}
                onComplete={handleDrillComplete}
                nextLabel="Generate Next AI Drill"
                onNext={runAnalysis}
              />
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default AITutorPage;
