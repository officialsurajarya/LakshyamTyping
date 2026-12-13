import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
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
  const [timerStarted, setTimerStarted] = useState(false);
  const [wave, setWave] = useState([]);
  const [waveNum, setWaveNum] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);
  const waveRef = useRef(null);

  const pool = GAME_WORD_POOLS[language].homeRow;
  const pickNext = () => pool[Math.floor(Math.random() * pool.length)];

  const buildWave = () =>
    Array.from({ length: 8 }, () => ({ key: pickNext(), status: 'pending' }));

  const targetKey = wave[cursor]?.key || 'f';

  const startGame = () => {
    const dur = difficulty === 'easy' ? 45 : difficulty === 'medium' ? 60 : 60;
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(dur);
    setTimerStarted(false);
    setWave(buildWave());
    setWaveNum(1);
    setCursor(0);
    setInputVal('');
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useLayoutEffect(() => {
    if (waveNum > 1 && waveRef.current?.animate) {
      waveRef.current.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 16px, 0) scale(0.96)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }, [waveNum]);

  useEffect(() => {
    if (status !== 'playing' || !timerStarted) return undefined;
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
  }, [status, timerStarted]);

  useLayoutEffect(() => {
    if (waveNum > 1 && waveRef.current?.animate) {
      waveRef.current.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 16px, 0) scale(0.96)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }, [waveNum]);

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

    if (!timerStarted) setTimerStarted(true);

    const isHit = last.toLowerCase() === targetKey.toLowerCase();
    const alreadyMissed = wave[cursor]?.status === 'incorrect';

    if (isHit) {
      const nextCombo = alreadyMissed ? 0 : combo + 1;
      const mult = Math.min(5, 1 + Math.floor(nextCombo / 5));
      setCombo(nextCombo);
      setHits((h) => h + 1);
      setScore((s) => s + 15 * mult);
      soundFX.keyHit(soundEnabled);

      if (cursor + 1 >= wave.length) {
        setWave(buildWave());
        setWaveNum((n) => n + 1);
        setCursor(0);
      } else {
        setWave((prev) =>
          prev.map((t, i) =>
            i === cursor
              ? { ...t, status: t.status === 'incorrect' ? 'incorrect' : 'correct' }
              : t
          )
        );
        setCursor((c) => c + 1);
      }
    } else {
      if (!alreadyMissed) {
        setCombo(0);
        setMisses((m) => m + 1);
        setWave((prev) =>
          prev.map((t, i) => (i === cursor ? { ...t, status: 'incorrect' } : t))
        );
      }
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
      <div
        className="tm-game-arena position-relative p-4 p-md-5 d-flex flex-column align-items-center justify-content-center"
        onClick={() => inputRef.current?.focus()}
        style={{ cursor: 'text', minHeight: 290 }}
      >
        <div className="mb-4 fw-semibold text-info" style={{ fontSize: '0.9rem', letterSpacing: '0.04em' }}>
          {timerStarted
            ? 'TYPE THE HIGHLIGHTED KEY • COMPLETE BOTH 4-KEY BLOCKS FOR NEXT WAVE'
            : 'PRESS THE FIRST HIGHLIGHTED KEY TO START THE TIMER'}
        </div>
        <div
          ref={waveRef}
          className="d-flex flex-wrap justify-content-center align-items-center gap-4 py-3 px-2"
          style={{ willChange: 'transform, opacity' }}
        >
          {[wave.slice(0, 4), wave.slice(4, 8)].map((block, bIdx) => (
            <div key={bIdx} className="tm-keylane-group">
              {block.map((item, localIdx) => {
                const idx = bIdx * 4 + localIdx;
                const isCurrent = idx === cursor;
                const isCorrect = item.status === 'correct';
                const isIncorrect = item.status === 'incorrect';

                const bg = isCurrent
                  ? isIncorrect
                    ? 'linear-gradient(135deg, #ef4444, #991b1b)'
                    : 'linear-gradient(135deg, #1d4ed8, #0b1f4d)'
                  : isCorrect
                  ? 'rgba(22, 163, 74, 0.28)'
                  : isIncorrect
                  ? 'rgba(220, 38, 38, 0.35)'
                  : '#1e293b';

                const border = isCurrent
                  ? isIncorrect
                    ? '2.5px solid #fca5a5'
                    : '2.5px solid #facc15'
                  : isCorrect
                  ? '2px solid #22c55e'
                  : isIncorrect
                  ? '2px solid #ef4444'
                  : '1px solid #475569';

                return (
                  <div
                    key={idx}
                    className={`rounded-3 d-flex align-items-center justify-content-center fw-bold flex-shrink-0 ${
                      language === 'hi' ? 'font-hindi' : 'font-mono-typing'
                    }`}
                    style={{
                      width: 68,
                      height: 82,
                      fontSize: '2rem',
                      background: bg,
                      border,
                      color: isCorrect ? '#86efac' : isIncorrect ? '#fca5a5' : '#ffffff',
                      transform: isCurrent ? 'scale(1.12) translateY(-3px)' : 'scale(1)',
                      boxShadow: isCurrent
                        ? isIncorrect
                          ? '0 0 22px rgba(239, 68, 68, 0.5)'
                          : '0 0 22px rgba(250, 204, 21, 0.45)'
                        : 'none',
                      transition: 'transform 0.12s ease, background 0.12s ease, border-color 0.12s ease',
                    }}
                  >
                    {item.key.toUpperCase()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <input
          ref={inputRef}
          type="text"
          className="tm-keylane-hidden-input"
          value={inputVal}
          onChange={handleInput}
          aria-label="Home row game input"
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default HomeRowChallengeGame;
