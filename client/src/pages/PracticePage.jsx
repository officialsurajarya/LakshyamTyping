import React, { useState, useEffect, useCallback } from 'react';
import { Card, Row, Col, Form, Button, ButtonGroup, Badge } from 'react-bootstrap';
import { Shuffle } from 'lucide-react';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import FullscreenTypingWrapper, {
  requestBrowserFullscreen,
  exitBrowserFullscreen,
} from '../components/FullscreenTypingWrapper.jsx';
import { PRACTICE_DATASETS, pickRandomParagraph } from '../utils/datasets.js';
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

const LEVELS = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

const PracticePage = ({ initialSessionType = 'practice' }) => {
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();
  const { isAuthenticated, updateUserState } = useAuth();

  const [isFullscreen, setIsFullscreen] = useState(true);
  const [sessionType, setSessionType] = useState(initialSessionType); // 'practice' | 'test'
  const [subMode, setSubMode] = useState('paragraphs');
  const [level, setLevel] = useState('easy');
  const [duration, setDuration] = useState(initialSessionType === 'test' ? 60 : 0);
  const [customSeconds, setCustomSeconds] = useState(45);
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customText, setCustomText] = useState(
    'Type your own custom passage here to practice any text in English or Hindi.'
  );
  const [passageIdx, setPassageIdx] = useState(0);
  const [paragraphState, setParagraphState] = useState(() =>
    pickRandomParagraph(typingLanguage, 'easy', -1)
  );

  const loadNewParagraph = useCallback(
    (lang = typingLanguage, lvl = level) => {
      setParagraphState((prev) => pickRandomParagraph(lang, lvl, prev.index));
    },
    [typingLanguage, level]
  );

  useEffect(() => {
    setParagraphState((prev) => pickRandomParagraph(typingLanguage, level, prev.index));
  }, [typingLanguage, level]);

  const activeText =
    subMode === 'custom'
      ? customText
      : subMode === 'paragraphs'
      ? paragraphState.text
      : PRACTICE_DATASETS[typingLanguage][subMode]?.[
          passageIdx % (PRACTICE_DATASETS[typingLanguage][subMode]?.length || 1)
        ] || paragraphState.text;

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      if (prev) exitBrowserFullscreen();
      else requestBrowserFullscreen();
      return !prev;
    });
  };

  const handleComplete = async (metrics) => {
    const isSpeedTest = sessionType === 'test';
    const payload = {
      ...metrics,
      mode: isSpeedTest ? 'test' : subMode === 'custom' ? 'custom' : 'practice',
      practiceSubMode: isSpeedTest
        ? `${useCustomTime ? customSeconds : duration}s_${level}_speed_test`
        : subMode === 'paragraphs'
        ? `paragraphs_${level}`
        : subMode,
    };

    if (isAuthenticated) {
      try {
        const { data } = await api.post('/typing/results', payload);
        if (data.user) updateUserState(data.user);
        showToast(
          isSpeedTest
            ? `Speed Test recorded: ${data.result.wpm} WPM (${data.result.accuracy}%) • +${data.xpEarned} XP`
            : `Saved! +${data.xpEarned} XP earned.`,
          'success'
        );
      } catch {
        showToast('Could not save result to server.', 'warning');
      }
    } else {
      saveGuestTypingResult(payload);
      showToast(
        isSpeedTest
          ? `Guest Test: ${metrics.wpm} WPM saved locally!`
          : 'Practice saved locally in Guest Mode.',
        'info'
      );
    }
  };

  return (
    <FullscreenTypingWrapper
      isFullscreen={isFullscreen}
      onFullscreenChange={setIsFullscreen}
      title="Typing Practice & Speed Test"
      toolbar={
        <>
          <ButtonGroup size="sm">
            <Button
              variant={sessionType === 'practice' ? 'primary' : 'outline-primary'}
              onClick={() => {
                setSessionType('practice');
                setUseCustomTime(false);
              }}
            >
              Practice
            </Button>
            <Button
              variant={sessionType === 'test' ? 'primary' : 'outline-primary'}
              onClick={() => {
                setSessionType('test');
                setSubMode('paragraphs');
                setUseCustomTime(false);
                if (duration === 0) setDuration(60);
              }}
            >
              Official Speed Test
            </Button>
          </ButtonGroup>

          <ButtonGroup size="sm">
            {LEVELS.map((l) => (
              <Button
                key={l.key}
                variant={level === l.key ? 'warning' : 'outline-secondary'}
                onClick={() => {
                  setSubMode('paragraphs');
                  setLevel(l.key);
                }}
              >
                {l.label}
              </Button>
            ))}
          </ButtonGroup>

          <Button
            size="sm"
            variant="outline-primary"
            onClick={() => {
              if (subMode === 'paragraphs') loadNewParagraph();
              else setPassageIdx((i) => i + 1);
            }}
            className="d-flex align-items-center gap-1"
          >
            <Shuffle size={14} /> New Passage
          </Button>
        </>
      }
    >
      <Card className="p-3 mb-3">
        <Row className="g-2 align-items-end">
          <Col md={2}>
            <Form.Label className="small fw-semibold">Language</Form.Label>
            <ButtonGroup size="sm" className="w-100">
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
          </Col>

          <Col md={3}>
            <Form.Label className="small fw-semibold">Practice Mode</Form.Label>
            <Form.Select size="sm" value={subMode} onChange={(e) => setSubMode(e.target.value)}>
              <option value="paragraphs">Paragraphs (50 Random)</option>
              <option value="random_letters">Random Letters</option>
              <option value="words">Common Words</option>
              <option value="sentences">Sentences</option>
              <option value="numbers">Numbers</option>
              <option value="symbols">Symbols &amp; Punctuation</option>
              <option value="custom">Custom Text</option>
            </Form.Select>
          </Col>

          <Col md={7}>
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
                size="sm"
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
        {subMode === 'paragraphs' && (
          <div className="mb-2 d-flex justify-content-between align-items-center">
            <Badge bg="primary" className="text-capitalize">
              Level: {level}
            </Badge>
            <span className="small text-muted">Randomly selected from 50 unique paragraphs</span>
          </div>
        )}
        <TypingEngine
          text={activeText}
          language={typingLanguage}
          countdownSeconds={useCustomTime ? customSeconds : duration}
          embeddedFullscreen
          externalFullscreen={isFullscreen}
          onExternalFullscreenToggle={handleToggleFullscreen}
          onContinuePassage={() => {
            if (subMode === 'paragraphs') loadNewParagraph();
            else setPassageIdx((i) => i + 1);
          }}
          onComplete={handleComplete}
          nextLabel="Load Next Random Passage"
          onNext={() => {
            if (subMode === 'paragraphs') loadNewParagraph();
            else setPassageIdx((i) => i + 1);
          }}
        />
      </Card>
    </FullscreenTypingWrapper>
  );
};

export default PracticePage;
