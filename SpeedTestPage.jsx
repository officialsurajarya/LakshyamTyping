import React, { useState } from 'react';
import { Card, Button, ButtonGroup, Badge } from 'react-bootstrap';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import { PRACTICE_DATASETS } from '../utils/datasets.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { saveGuestTypingResult } from '../utils/guestStorage.js';

const DURATIONS = [15, 30, 60, 120, 300, 600];

const SpeedTestPage = () => {
  const { typingLanguage, setTypingLanguage, showToast } = useTheme();
  const { isAuthenticated, updateUserState } = useAuth();
  const [duration, setDuration] = useState(60);
  const [idx, setIdx] = useState(0);

  const passages = PRACTICE_DATASETS[typingLanguage].paragraphs;
  const testText = `${passages[idx % passages.length]} ${passages[(idx + 1) % passages.length]}`;

  const handleComplete = async (metrics) => {
    const payload = { ...metrics, mode: 'test', practiceSubMode: `${duration}s_speed_test` };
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
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h2 className="mb-1">Official Typing Speed Test</h2>
          <p className="text-muted small mb-0">
            Standard WPM = (Correct Characters ÷ 5) ÷ Elapsed Minutes. Verified results count toward
            Leaderboards &amp; Certificates.
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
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
              English
            </Button>
            <Button
              variant={typingLanguage === 'hi' ? 'primary' : 'outline-secondary'}
              onClick={() => setTypingLanguage('hi')}
              className="font-hindi"
            >
              हिंदी
            </Button>
          </ButtonGroup>
        </div>
      </div>

      <Card className="p-4">
        <div className="mb-2 d-flex justify-content-between align-items-center">
          <Badge bg="primary">Countdown: {duration < 60 ? `${duration}s` : `${duration / 60} min`}</Badge>
          <span className="small text-muted">Timer begins on your first keystroke</span>
        </div>
        <TypingEngine
          text={testText}
          language={typingLanguage}
          countdownSeconds={duration}
          autoShowKeyboard={false}
          onComplete={handleComplete}
          nextLabel="New Speed Test"
          onNext={() => setIdx((i) => i + 1)}
        />
      </Card>
    </div>
  );
};

export default SpeedTestPage;
