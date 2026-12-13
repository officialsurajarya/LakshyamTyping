import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button, ButtonGroup, Spinner, Alert } from 'react-bootstrap';
import { CheckCircle2, Lock, PlayCircle, Clock } from 'lucide-react';
import api from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';

const AcademyPage = () => {
  const { typingLanguage, setTypingLanguage } = useTheme();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLessons = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/lessons?language=${typingLanguage}`);
        setLessons(data.lessons || []);
      } catch {
        setError('Could not load lessons from API. Ensure the backend server is running and seeded.');
      } finally {
        setLoading(false);
      }
    };
    fetchLessons();
  }, [typingLanguage]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="mb-1">
            {typingLanguage === 'hi' ? 'हिंदी टाइपिंग अकादमी (10 स्तर)' : 'English Typing Academy (10 Levels)'}
          </h2>
          <p className="text-muted small mb-0">
            {typingLanguage === 'hi'
              ? 'देवनागरी स्वर, व्यंजन, मात्राएँ, संयुक्ताक्षर और व्यावसायिक हिंदी टाइपिंग का क्रमबद्ध पाठ्यक्रम।'
              : 'Progressive touch-typing curriculum from Home Row fundamentals to 50+ WPM professional mastery.'}
          </p>
        </div>

        <ButtonGroup>
          <Button
            variant={typingLanguage === 'en' ? 'primary' : 'outline-primary'}
            onClick={() => setTypingLanguage('en')}
          >
            English Track (10)
          </Button>
          <Button
            variant={typingLanguage === 'hi' ? 'primary' : 'outline-primary'}
            onClick={() => setTypingLanguage('hi')}
            className="font-hindi"
          >
            हिन्दी ट्रैक (10)
          </Button>
        </ButtonGroup>
      </div>

      {error && <Alert variant="warning">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <Row className="g-3">
          {lessons.map((lesson) => {
            const isCompleted = lesson.progress?.status === 'completed';
            const isUnlocked = lesson.unlocked || lesson.levelNumber === 1;
            return (
              <Col md={6} lg={4} key={lesson._id}>
                <Card className={`h-100 p-4 tm-stat-card ${isCompleted ? 'border-success' : ''}`}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <Badge bg={isCompleted ? 'success' : isUnlocked ? 'primary' : 'secondary'}>
                      Level {String(lesson.levelNumber).padStart(2, '0')}
                    </Badge>
                    <div className="d-flex align-items-center gap-2 small text-muted">
                      <span>+{lesson.xpReward} XP</span>
                      {isCompleted ? (
                        <CheckCircle2 size={18} className="text-success" />
                      ) : !isUnlocked ? (
                        <Lock size={16} />
                      ) : null}
                    </div>
                  </div>

                  <h5 className={`mb-1 ${lesson.language === 'hi' ? 'font-hindi' : ''}`}>
                    {lesson.title}
                  </h5>
                  <p className="text-muted small flex-grow-1">{lesson.subtitle || lesson.description}</p>

                  <div className="d-flex flex-wrap gap-1 mb-3">
                    {(lesson.targetKeys || []).slice(0, 8).map((k, i) => (
                      <Badge key={i} bg="light" text="dark" className="border font-hindi">
                        {k}
                      </Badge>
                    ))}
                  </div>

                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="small text-muted">
                      <Clock size={14} className="me-1" />
                      {lesson.estimatedMinutes} min
                    </span>
                    <Button
                      as={Link}
                      to={`/academy/${lesson.slug}`}
                      size="sm"
                      variant={isCompleted ? 'outline-success' : 'primary'}
                    >
                      <PlayCircle size={15} className="me-1" />
                      {isCompleted ? 'Review' : isUnlocked ? 'Start Level' : 'Preview'}
                    </Button>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
};

export default AcademyPage;
