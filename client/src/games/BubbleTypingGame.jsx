import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const COLORS = ['#2563EB', '#7C3AED', '#0EA5E9', '#16A34A', '#F59E0B', '#EC4899'];

const BubbleTypingGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [popped, setPopped] = useState(0);
  const [missed, setMissed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [bubbles, setBubbles] = useState([]);
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language][difficulty] || GAME_WORD_POOLS[language].medium;

  const startGame = () => {
    setScore(0);
    setPopped(0);
    setMissed(0);
    setTimeLeft(difficulty === 'easy' ? 60 : 75);
    setBubbles([]);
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
    if (status !== 'playing') return undefined;
    const spawnMs = difficulty === 'easy' ? 2000 : difficulty === 'medium' ? 1450 : 1050;
    const riseStep = difficulty === 'easy' ? 2.2 : difficulty === 'medium' ? 3.2 : 4.3;

    const spawner = setInterval(() => {
      const word = pool[Math.floor(Math.random() * pool.length)];
      setBubbles((prev) => [
        ...prev.slice(-10),
        {
          id: Date.now() + Math.random(),
          word,
          x: 14 + Math.random() * 72,
          y: 86,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        },
      ]);
    }, spawnMs);

    const riser = setInterval(() => {
      setBubbles((prev) => {
        const next = [];
        let escaped = 0;
        for (const b of prev) {
          if (b.y - riseStep <= 5) escaped += 1;
          else next.push({ ...b, y: b.y - riseStep });
        }
        if (escaped > 0) setMissed((m) => m + escaped);
        return next;
      });
    }, 140);

    return () => {
      clearInterval(spawner);
      clearInterval(riser);
    };
  }, [status, difficulty, pool]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const total = popped + missed;
      const accuracy = total > 0 ? Math.round((popped / total) * 100) : 100;
      const wpm = Math.round(popped * 1.5 * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(30, Math.round(score / 15)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, popped, missed, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleChange = (e) => {
    const val = e.target.value;
    setTyped(val);
    const cleaned = val.trim().normalize('NFC');
    const idx = bubbles.findIndex((b) => b.word.normalize('NFC') === cleaned);
    if (idx !== -1) {
      const target = bubbles[idx];
      setBubbles((prev) => prev.filter((b) => b.id !== target.id));
      setPopped((p) => p + 1);
      setScore((s) => s + target.word.length * 18);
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
            <div className="small text-muted">Popped</div>
            <Badge bg="info">{popped}</Badge>
          </div>
          <div>
            <div className="small text-muted">Escaped</div>
            <Badge bg="secondary">{missed}</Badge>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-3" style={{ minHeight: 350 }}>
        {bubbles.map((b) => (
          <div
            key={b.id}
            className={`tm-bubble ${language === 'hi' ? 'font-hindi' : ''}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              transform: 'translate(-50%, -50%)',
              backgroundColor: b.color,
            }}
          >
            {b.word}
          </div>
        ))}
        <div
          className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-center"
          style={{ background: 'rgba(15,23,42,0.85)' }}
        >
          <input
            ref={inputRef}
            type="text"
            className={`form-control text-center ${language === 'hi' ? 'font-hindi' : ''}`}
            style={{ maxWidth: 320 }}
            value={typed}
            onChange={handleChange}
            placeholder="Type any rising bubble word to pop it..."
            autoFocus
          />
        </div>
      </div>
    </GameShell>
  );
};

export default BubbleTypingGame;
