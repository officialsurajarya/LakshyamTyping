import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const HomeRowChallengeGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [targetKey, setTargetKey] = useState('f');
  const [inputVal, setInputVal] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language].homeRow;
  const pickNext = () => pool[Math.floor(Math.random() * pool.length)];

  const startGame = () => {
    const dur = difficulty === 'easy' ? 45 : difficulty === 'medium' ? 60 : 60;
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(dur);
    setTargetKey(pickNext());
    setInputVal('');
    setFinalStats(null);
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
      const total = hits + misses;
      const accuracy = total > 0 ? Math.round((hits / total) * 100) : 100;
      const dur = difficulty === 'easy' ? 45 : 60;
      const wpm = Math.round((hits / 5 / (dur / 60)) * 10) / 10;
      const payload = { gameSlug: gameMeta.slug, language, difficulty, score, wpm, accuracy, durationSeconds: dur };
      setFinalStats({ ...payload, xpEarned: Math.max(25, Math.round(score / 15)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, hits, misses, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleInput = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    const last = Array.from(val).pop();
    setInputVal('');
    if (!last) return;

    if (last.toLowerCase() === targetKey.toLowerCase()) {
      const nextCombo = combo + 1;
      const mult = Math.min(5, 1 + Math.floor(nextCombo / 5));
      setCombo(nextCombo);
      setHits((h) => h + 1);
      setScore((s) => s + 15 * mult);
      setTargetKey(pickNext());
      soundFX.keyHit(soundEnabled);
    } else {
      setCombo(0);
      setMisses((m) => m + 1);
      soundFX.keyError(soundEnabled);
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
            <div className="small text-muted">Combo</div>
            <Badge bg="warning" text="dark">{combo}x</Badge>
          </div>
          <div>
            <div className="small text-muted">Hits / Misses</div>
            <div className="fw-bold">{hits} / {misses}</div>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center">
        <div className="small text-info mb-2">STRIKE THE HIGHLIGHTED HOME-ROW LANE</div>
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
          {pool.map((k) => {
            const active = k === targetKey;
            return (
              <div
                key={k}
                className={`rounded-3 d-flex align-items-center justify-content-center fw-bold ${
                  language === 'hi' ? 'font-hindi' : ''
                }`}
                style={{
                  width: 58,
                  height: 68,
                  fontSize: '1.5rem',
                  background: active ? 'linear-gradient(135deg,#2563EB,#7C3AED)' : '#1e293b',
                  border: active ? '2px solid #93c5fd' : '1px solid #475569',
                  transform: active ? 'scale(1.16)' : 'scale(1)',
                  transition: 'all 0.12s ease',
                }}
              >
                {k.toUpperCase()}
              </div>
            );
          })}
        </div>
        <input
          ref={inputRef}
          type="text"
          className="form-control text-center"
          style={{ maxWidth: 260 }}
          value={inputVal}
          onChange={handleInput}
          placeholder="Type highlighted key..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default HomeRowChallengeGame;
