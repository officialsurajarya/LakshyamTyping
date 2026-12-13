import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const NumberNinjaGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [slashes, setSlashes] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [target, setTarget] = useState('2026');
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language].numbers;
  const pickTarget = () => {
    if (difficulty === 'hard') {
      const a = Math.floor(10 + Math.random() * 89);
      const b = Math.floor(10 + Math.random() * 89);
      return `${a}+${b}=${a + b}`;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const startGame = () => {
    setScore(0);
    setSlashes(0);
    setCombo(0);
    setTimeLeft(60);
    setTarget(pickTarget());
    setTyped('');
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
      const wpm = Math.round(slashes * 1.4 * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy: 95,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(30, Math.round(score / 16)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, slashes, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);
    if (val.trim() === target) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setSlashes((s) => s + 1);
      setScore((sc) => sc + target.length * 20 + nextCombo * 12);
      setTarget(pickTarget());
      setTyped('');
      soundFX.wordPop(soundEnabled);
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
            <div className="small text-muted">Slices</div>
            <Badge bg="info">{slashes} ⚔️</Badge>
          </div>
          <div>
            <div className="small text-muted">Combo</div>
            <Badge bg="warning" text="dark">{combo}x</Badge>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center">
        <div className="small text-info mb-2">NUMBER ROW & SYMBOLS DOJO</div>
        <div
          className="px-4 py-3 rounded-4 mb-4 fw-bold font-mono-typing"
          style={{
            fontSize: '2.5rem',
            background: 'linear-gradient(135deg, rgba(20,184,166,0.25), rgba(37,99,235,0.25))',
            border: '2px solid #14b8a6',
          }}
        >
          {target}
        </div>
        <input
          ref={inputRef}
          type="text"
          className="form-control form-control-lg text-center font-mono-typing"
          style={{ maxWidth: 320 }}
          value={typed}
          onChange={handleChange}
          placeholder="Slice the number/symbol..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default NumberNinjaGame;
