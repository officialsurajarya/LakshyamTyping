import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Badge, Form } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const RhythmKeysGame = ({ gameMeta, onFinish }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [status, setStatus] = useState('idle');
  const [difficulty, setDifficulty] = useState('easy');
  const [language, setLanguage] = useState(typingLanguage);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [sequence, setSequence] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const keyPool =
    language === 'hi'
      ? GAME_WORD_POOLS.hi.homeRow
      : difficulty === 'easy'
      ? GAME_WORD_POOLS.en.homeRow
      : 'asdfjkl;qweruiopzxcvbnm'.split('');

  const buildSequence = useCallback(() => {
    const len = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 6 : 7;
    return Array.from({ length: len }, () => keyPool[Math.floor(Math.random() * keyPool.length)]);
  }, [difficulty, keyPool]);

  const startGame = () => {
    const dur = difficulty === 'easy' ? 75 : 60;
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(dur);
    setFinalStats(null);
    setSequence(buildSequence());
    setCursor(0);
    setInputVal('');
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
      const dur = difficulty === 'easy' ? 75 : 60;
      const wpm = Math.round((hits / 5 / (dur / 60)) * 10) / 10;
      const payload = { score, wpm, accuracy, durationSeconds: dur, difficulty, language };
      setFinalStats({ ...payload, xpEarned: Math.max(25, Math.round(score / 15)) });
      onFinish?.(payload);
    }
  }, [status, finalStats, score, hits, misses, difficulty, language, onFinish]);

  const handleInput = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setInputVal('');
    const ch = Array.from(val).pop();
    if (!ch) return;

    const expected = sequence[cursor] || '';
    if (ch.toLowerCase() === expected.toLowerCase()) {
      const nextCombo = combo + 1;
      const mult = Math.min(6, 1 + Math.floor(nextCombo / 5));
      setCombo(nextCombo);
      setHits((h) => h + 1);
      setScore((s) => s + 15 * mult);
      soundFX.keyHit(soundEnabled);

      if (cursor + 1 >= sequence.length) {
        soundFX.success(soundEnabled);
        setSequence(buildSequence());
        setCursor(0);
      } else {
        setCursor((c) => c + 1);
      }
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
            <Badge bg="warning" text="dark">
              {combo}x
            </Badge>
          </div>
          <div>
            <div className="small text-muted">Hits / Misses</div>
            <div className="fw-bold">
              {hits} / {misses}
            </div>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div
        className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center"
        onClick={() => inputRef.current?.focus()}
        style={{ cursor: 'text' }}
      >
        <div className="small text-info mb-3">
          STRIKE THE HIGHLIGHTED RHYTHM TILE IN SEQUENCE
        </div>
        <div className="d-flex flex-wrap justify-content-center gap-3 mb-4">
          {sequence.map((k, idx) => {
            const isDone = idx < cursor;
            const isCurrent = idx === cursor;
            return (
              <div
                key={`${k}-${idx}`}
                className={`rounded-4 d-flex align-items-center justify-content-center fw-bold ${
                  language === 'hi' ? 'font-hindi' : 'font-mono-typing'
                }`}
                style={{
                  width: 62,
                  height: 72,
                  fontSize: '1.6rem',
                  background: isCurrent
                    ? 'linear-gradient(135deg, #1d4ed8, #0b1f4d)'
                    : isDone
                    ? 'rgba(22, 163, 74, 0.25)'
                    : 'rgba(255,255,255,0.08)',
                  border: isCurrent
                    ? '2.5px solid #facc15'
                    : isDone
                    ? '2px solid #22c55e'
                    : '1.5px solid rgba(255,255,255,0.2)',
                  color: isDone ? '#86efac' : '#ffffff',
                  transform: isCurrent ? 'scale(1.12) translateY(-4px)' : 'none',
                  boxShadow: isCurrent ? '0 0 22px rgba(250, 204, 21, 0.4)' : 'none',
                  transition: 'all 0.14s ease',
                }}
              >
                {k}
              </div>
            );
          })}
        </div>
        <Form.Control
          ref={inputRef}
          value={inputVal}
          onChange={handleInput}
          placeholder="Type highlighted key..."
          className="text-center fw-bold"
          style={{ maxWidth: 260 }}
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default RhythmKeysGame;
