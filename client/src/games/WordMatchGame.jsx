import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Badge, Form } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const pickFourWords = (pool) => {
  const copy = [...pool];
  const out = [];
  while (out.length < 4 && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
};

const WordMatchGame = ({ gameMeta, onFinish }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [status, setStatus] = useState('idle');
  const [difficulty, setDifficulty] = useState('easy');
  const [language, setLanguage] = useState(typingLanguage);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [cards, setCards] = useState([]);
  const [targetIdx, setTargetIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [streak, setStreak] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool =
    GAME_WORD_POOLS[language]?.[difficulty] || GAME_WORD_POOLS.en.easy;

  const loadBoard = useCallback(() => {
    const nextCards = pickFourWords(pool);
    setCards(nextCards);
    setTargetIdx(Math.floor(Math.random() * Math.max(1, nextCards.length)));
    setTyped('');
  }, [pool]);

  const startGame = () => {
    const dur = difficulty === 'easy' ? 75 : difficulty === 'medium' ? 60 : 60;
    setScore(0);
    setStreak(0);
    setCleared(0);
    setMistakes(0);
    setTimeLeft(dur);
    setFinalStats(null);
    loadBoard();
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setStatus('over');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [status]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const total = cleared + mistakes;
      const accuracy = total > 0 ? Math.round((cleared / total) * 100) : 100;
      const dur = difficulty === 'easy' ? 75 : 60;
      const wpm = Math.round((cleared * 5) / 5 / (dur / 60));
      const payload = { score, wpm, accuracy, durationSeconds: dur, difficulty, language };
      setFinalStats({ ...payload, xpEarned: Math.max(25, Math.round(score / 12)) });
      onFinish?.(payload);
    }
  }, [status, finalStats, score, cleared, mistakes, difficulty, language, onFinish]);

  const targetWord = cards[targetIdx] || '';

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);

    if (val.trim() === targetWord) {
      const nextStreak = streak + 1;
      const bonus = nextStreak % 5 === 0 ? 30 : 0;
      setStreak(nextStreak);
      setCleared((c) => c + 1);
      setScore((s) => s + 25 + nextStreak * 3 + bonus);
      if (nextStreak % 5 === 0) setTimeLeft((t) => t + 3);
      soundFX.success(soundEnabled);
      loadBoard();
    } else if (targetWord && !targetWord.startsWith(val.trim())) {
      setMistakes((m) => m + 1);
      setStreak(0);
      soundFX.keyError(soundEnabled);
    } else {
      soundFX.keyHit(soundEnabled);
    }
  };

  return (
    <GameShell
      gameMeta={gameMeta}
      status={status}
      difficulty={difficulty}
      onDifficultyChange={setDifficulty}
      language={language}
      onLanguageChange={setLanguage}
      score={score}
      timeLeft={timeLeft}
      extraHud={
        <div className="d-flex justify-content-around align-items-center">
          <div>
            <div className="small text-muted">Streak</div>
            <Badge bg="success">{streak}x</Badge>
          </div>
          <div>
            <div className="small text-muted">Cleared</div>
            <div className="fw-bold">{cleared}</div>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center">
        <div className="small text-info mb-3">
          TYPE THE GOLDEN TARGET CARD (EVERY 5 STREAK = +3s)
        </div>
        <div className="row g-3 w-100 mb-4" style={{ maxWidth: 640 }}>
          {cards.map((word, idx) => {
            const isTarget = idx === targetIdx;
            return (
              <div key={`${word}-${idx}`} className="col-6">
                <div
                  className={`p-3 rounded-4 text-center fw-bold ${
                    language === 'hi' ? 'font-hindi' : 'font-mono-typing'
                  }`}
                  style={{
                    fontSize: '1.45rem',
                    background: isTarget
                      ? 'linear-gradient(135deg, #1d4ed8, #0b1f4d)'
                      : 'rgba(255,255,255,0.06)',
                    border: isTarget ? '2.5px solid #facc15' : '1.5px solid rgba(148,163,184,0.25)',
                    color: '#ffffff',
                    boxShadow: isTarget ? '0 0 20px rgba(250, 204, 21, 0.35)' : 'none',
                    transform: isTarget ? 'scale(1.03)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {word}
                </div>
              </div>
            );
          })}
        </div>
        <Form.Control
          ref={inputRef}
          value={typed}
          onChange={handleChange}
          placeholder={`Type "${targetWord}"...`}
          className={`text-center fw-bold ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'}`}
          style={{ maxWidth: 340, fontSize: '1.15rem' }}
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default WordMatchGame;
