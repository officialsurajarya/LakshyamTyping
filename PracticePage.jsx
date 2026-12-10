import React, { useState } from 'react';
import { Card, Row, Col, Form, Button, ButtonGroup } from 'react-bootstrap';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import { PRACTICE_DATASETS } from '../utils/datasets.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { saveGuestTypingResult } from '../utils/guestStorage.js';

const TIME_OPTIONS = [
  { label: 'Passage', value: 0 },
  { label: '15s', value: 15 },
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '2m', value: 120 },
  { label: '5m', value: 300 },
  { label: '10m', value: 600 },
];

const PracticePage = () => {
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();
  const { isAuthenticated, updateUserState } = useAuth();

  const [subMode, setSubMode] = useState('words');
  const [duration, setDuration] = useState(0);
  const [customSeconds, setCustomSeconds] = useState(45);
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customText, setCustomText] = useState(
    'Type your own custom passage here to practice any text in English or Hindi.'
  );
  const [passageIdx, setPassageIdx] = useState(0);

  const activeText =
    subMode === 'custom'
      ? customText
      : PRACTICE_DATASETS[typingLanguage][subMode]?.[passageIdx % 2] ||
        PRACTICE_DATASETS.en.words[0];

  const handleComplete = async (metrics) => {
    const payload = {
      ...metrics,
      mode: subMode === 'custom' ? 'custom' : 'practice',
      practiceSubMode: subMode,
    };

    if (isAuthenticated) {
      try {
        const { data } = await api.post('/typing/results', payload);
        if (data.user) updateUserState(data.user);
        showToast(`Saved! +${data.xpEarned} XP earned.`, 'success');
      } catch {
        showToast('Could not save result to server.', 'warning');
      }
    } else {
      saveGuestTypingResult(payload);
      showToast('Practice saved locally in Guest Mode.', 'info');
    }
  };

  return (
    <div>
      <h2 className="mb-1">Typing Practice Studio</h2>
      <p className="text-muted small mb-4">
        Customize language, mode, and timer to train specific keyboard skills.
      </p>

      <Card className="p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label className="small fw-semibold">Language</Form.Label>
            <ButtonGroup className="w-100">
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
          </Col>

          <Col md={4}>
            <Form.Label className="small fw-semibold">Practice Mode</Form.Label>
            <Form.Select value={subMode} onChange={(e) => setSubMode(e.target.value)}>
              <option value="random_letters">Random Letters / Characters</option>
              <option value="words">Common Words</option>
              <option value="sentences">Sentences</option>
              <option value="paragraphs">Paragraphs</option>
              <option value="numbers">Numbers</option>
              <option value="symbols">Symbols &amp; Punctuation</option>
              <option value="custom">Custom Text</option>
            </Form.Select>
          </Col>

          <Col md={5}>
            <Form.Label className="small fw-semibold">Timer Mode</Form.Label>
            <div className="d-flex flex-wrap gap-1">
              {TIME_OPTIONS.map((t) => (
                <Button
                  key={t.value}
                  size="sm"
                  variant={!useCustomTime && duration === t.value ? 'primary' : 'outline-secondary'}
                  onClick={() => {
                    setUseCustomTime(false);
                    setDuration(t.value);
                  }}
                >
                  {t.label}
                </Button>
              ))}
              <Button
                size="sm"
                variant={useCustomTime ? 'primary' : 'outline-secondary'}
                onClick={() => setUseCustomTime(true)}
              >
                Custom
              </Button>
            </div>
          </Col>

          {useCustomTime && (
            <Col md={4}>
              <Form.Label className="small fw-semibold">Custom Seconds (10 - 1800)</Form.Label>
              <Form.Control
                type="number"
                min={10}
                max={1800}
                value={customSeconds}
                onChange={(e) => setCustomSeconds(Math.max(10, Number(e.target.value) || 30))}
              />
            </Col>
          )}

          {subMode === 'custom' && (
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Enter Custom Practice Text</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
              />
            </Col>
          )}
        </Row>
      </Card>

      <Card className="p-4">
        <TypingEngine
          text={activeText}
          language={typingLanguage}
          countdownSeconds={useCustomTime ? customSeconds : duration}
          onComplete={handleComplete}
          nextLabel="Load Next Passage"
          onNext={() => setPassageIdx((i) => i + 1)}
        />
      </Card>
    </div>
  );
};

export default PracticePage;
