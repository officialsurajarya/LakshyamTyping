import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, ButtonGroup, Badge } from 'react-bootstrap';
import { Shuffle } from 'lucide-react';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import FullscreenTypingWrapper, {
  requestBrowserFullscreen,
  exitBrowserFullscreen,
} from '../components/FullscreenTypingWrapper.jsx';
import { pickRandomParagraph } from '../utils/datasets.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { saveGuestTypingResult } from '../utils/guestStorage.js';

const DURATIONS = [15, 30, 60, 120, 300, 600];
const LEVELS = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

const SpeedTestPage = () => {
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();
  const { isAuthenticated, updateUserState } = useAuth();

  const [isFullscreen, setIsFullscreen] = useState(true);
  const [duration, setDuration] = useState(60);
  const [level, setLevel] = useState('easy');
  const [paragraphState, setParagraphState] = useState(() =>
    pickRandomParagraph(typingLanguage, 'easy', -1)
  );

  const loadNewTestParagraph = useCallback(
    (lang = typingLanguage, lvl = level) => {
      setParagraphState((prev) => pickRandomParagraph(lang, lvl, prev.index));
    },
    [typingLanguage, level]
  );

  useEffect(() => {
    setParagraphState((prev) => pickRandomParagraph(typingLanguage, level, prev.index));
  }, [typingLanguage, level]);

  const handleToggleFullscreen = () => {
    setIsFullscreen((prev) => {
      if (prev) exitBrowserFullscreen();
      else requestBrowserFullscreen();
      return !prev;
    });
  };

  const handleComplete = async (metrics) => {
    const payload = {
      ...metrics,
      mode: 'test',
      practiceSubMode: `${duration}s_${level}_speed_test`,
    };
    if (isAuthenticated) {
      try {
        const { data } = await api.post('/typing/results', payload);
        if (data.user) updateUserState(data.user);
        showToast(
          `Speed Test recorded: ${data.result.wpm} WPM (${data.result.accuracy}%) • +${data.xpEarned} XP`,
          'success'
        );
      } catch {
        showToast('Could not submit speed test result.', 'warning');
      }
    } else {
      saveGuestTypingResult(payload);
      showToast(`Guest Test: ${metrics.wpm} WPM saved locally!`, 'info');
    }
  };

  return (
    <FullscreenTypingWrapper
      isFullscreen={isFullscreen}
      onFullscreenChange={setIsFullscreen}
      title="Official Typing Speed Test"
      toolbar={
        <>
          <ButtonGroup size="sm">
            {LEVELS.map((l) => (
              <Button
                key={l.key}
                variant={level === l.key ? 'warning' : 'outline-secondary'}
                onClick={() => setLevel(l.key)}
              >
                {l.label}
              </Button>
            ))}
          </ButtonGroup>

          <ButtonGroup size="sm">
            {DURATIONS.map((sec) => (
              <Button
                key={sec}
                variant={duration === sec ? 'primary' : 'outline-primary'}
                onClick={() => setDuration(sec)}
              >
                {sec < 60 ? `${sec}s` : `${sec / 60}m`}
              </Button>
            ))}
          </ButtonGroup>

          <ButtonGroup size="sm">
            <Button
              variant={typingLanguage === 'en' ? 'primary' : 'outline-secondary'}
              onClick={() => setTypingLanguage('en')}
            >
              EN
            </Button>
            <Button
              variant={typingLanguage === 'hi' ? 'primary' : 'outline-secondary'}
              onClick={() => setTypingLanguage('hi')}
              className="font-hindi"
            >
              हिंदी
            </Button>
          </ButtonGroup>

          <Button
            size="sm"
            variant="outline-primary"
            onClick={() => loadNewTestParagraph()}
            className="d-flex align-items-center gap-1"
          >
            <Shuffle size={14} /> New Paragraph
          </Button>
        </>
      }
    >
      <Card className="p-4">
        <div className="mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2">
            <Badge bg="primary">
              Countdown: {duration < 60 ? `${duration}s` : `${duration / 60} min`}
            </Badge>
            <Badge bg="warning" text="dark" className="text-capitalize">
              {level} Paragraph
            </Badge>
          </div>
          <span className="small text-muted">
            Randomly picked from 50 paragraphs • Timer begins on your first keystroke
          </span>
        </div>
        <TypingEngine
          text={paragraphState.text}
          language={typingLanguage}
          countdownSeconds={duration}
          autoShowKeyboard={false}
          embeddedFullscreen
          externalFullscreen={isFullscreen}
          onExternalFullscreenToggle={handleToggleFullscreen}
          onContinuePassage={() => loadNewTestParagraph()}
          onComplete={handleComplete}
          nextLabel="New Random Speed Test"
          onNext={() => loadNewTestParagraph()}
        />
      </Card>
    </FullscreenTypingWrapper>
  );
};

export default SpeedTestPage;
