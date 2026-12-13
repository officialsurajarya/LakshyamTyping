import React, { useState, useEffect, useRef } from 'react';
import { Badge, ProgressBar } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { PRACTICE_DATASETS } from '../utils/datasets.js';
import { compareUnicodeInput } from '../utils/grapheme.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const BOT_SPEEDS = { easy: 25, medium: 45, hard: 68 };

const TypeRacerGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [passage, setPassage] = useState('');
  const [typed, setTyped] = useState('');
  const [botProgress, setBotProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [winner, setWinner] = useState(null);
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const botWPM = BOT_SPEEDS[difficulty];

  const startGame = () => {
    const list = PRACTICE_DATASETS[language].sentences;
    setPassage(list[Math.floor(Math.random() * list.length)]);
    setTyped('');
    setBotProgress(0);
    setElapsed(0);
    setWinner(null);
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const comparison = compareUnicodeInput(passage, typed);
  const userProgress = comparison.completionPercentage;

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const totalChars = Math.max(1, passage.length);
    const botCharsPerSec = (botWPM * 5) / 60;

    const tick = setInterval(() => {
      setElapsed((e) => e + 1);
      setBotProgress((bp) => {
        const next = Math.min(100, bp + (botCharsPerSec / totalChars) * 100);
        if (next >= 100) {
          setWinner((w) => w || 'AI Bot');
          setStatus('over');
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [status, passage.length, botWPM]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);
    const comp = compareUnicodeInput(passage, val);
    soundFX.keyHit(soundEnabled);

    if (comp.typedGraphemes.length >= comp.targetGraphemes.length && comp.targetGraphemes.length > 0) {
      setWinner('You');
      setStatus('over');
      soundFX.complete(soundEnabled);
    }
  };

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const safeSec = Math.max(1, elapsed);
      const wpm = Math.round((comparison.correctChars / 5 / (safeSec / 60)) * 10) / 10;
      const total = comparison.correctChars + comparison.incorrectChars;
      const accuracy = total > 0 ? Math.round((comparison.correctChars / total) * 100) : 100;
      const score = Math.round(wpm * 20 + accuracy * 5 + (winner === 'You' ? 400 : 100));
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy,
        durationSeconds: safeSec,
      };
      setFinalStats({ ...payload, xpEarned: winner === 'You' ? 85 : 40 });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, elapsed, comparison, winner, difficulty, gameMeta.slug, language, onGameEnd]);

  return (
    <GameShell
      gameMeta={gameMeta}
      status={status}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      language={language}
      onLanguageChange={setLanguage}
      score={Math.round(userProgress * 10)}
      timeLeft={elapsed}
      extraHud={
        <div className="d-flex justify-content-around align-items-center">
          <div>
            <div className="small text-muted">AI Rival Pace</div>
            <Badge bg="warning" text="dark">{botWPM} WPM</Badge>
          </div>
          <div>
            <div className="small text-muted">Position</div>
            <Badge bg={userProgress >= botProgress ? 'success' : 'danger'}>
              {userProgress >= botProgress ? '1st Place' : '2nd Place'}
            </Badge>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4">
        <div className="mb-3">
          <div className="d-flex justify-content-between small mb-1">
            <span>🏎️ You ({userProgress}%)</span>
            <span>Finish 🏁</span>
          </div>
          <ProgressBar now={userProgress} variant="primary" style={{ height: 18 }} animated />
        </div>
        <div className="mb-4">
          <div className="d-flex justify-content-between small mb-1">
            <span>🤖 AI Rival — {botWPM} WPM ({Math.round(botProgress)}%)</span>
            <span>Finish 🏁</span>
          </div>
          <ProgressBar now={botProgress} variant="warning" style={{ height: 18 }} />
        </div>

        <div
          className={`p-3 rounded-3 mb-3 ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'}`}
          style={{ background: 'rgba(255,255,255,0.08)', fontSize: '1.15rem', lineHeight: 1.9 }}
        >
          {comparison.statuses.map((s, idx) => (
            <span
              key={idx}
              style={{
                color:
                  s.status === 'correct'
                    ? '#4ade80'
                    : s.status === 'incorrect'
                    ? '#f87171'
                    : s.status === 'current'
                    ? '#60a5fa'
                    : '#cbd5e1',
                textDecoration: s.status === 'current' ? 'underline' : 'none',
              }}
            >
              {s.char}
            </span>
          ))}
        </div>

        <input
          ref={inputRef}
          type="text"
          className={`form-control ${language === 'hi' ? 'font-hindi' : ''}`}
          value={typed}
          onChange={handleChange}
          placeholder="Type the race passage to overtake the AI rival!"
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default TypeRacerGame;
