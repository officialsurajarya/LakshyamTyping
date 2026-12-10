import React, { useState, useEffect, useRef } from 'react';
import { ProgressBar } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const KeyboardDefenderGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [shield, setShield] = useState(100);
  const [destroyed, setDestroyed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(75);
  const [drones, setDrones] = useState([]);
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language][difficulty] || GAME_WORD_POOLS[language].medium;

  const startGame = () => {
    setScore(0);
    setShield(100);
    setDestroyed(0);
    setTimeLeft(difficulty === 'easy' ? 75 : 90);
    setDrones([]);
    setTyped('');
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus('over');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const spawnMs = difficulty === 'easy' ? 2400 : difficulty === 'medium' ? 1800 : 1300;
    const stepSpeed = difficulty === 'easy' ? 2.2 : difficulty === 'medium' ? 3.2 : 4.4;

    const spawner = setInterval(() => {
      const word = pool[Math.floor(Math.random() * pool.length)];
      setDrones((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), word, x: 92, lane: Math.floor(Math.random() * 4) },
      ]);
    }, spawnMs);

    const mover = setInterval(() => {
      setDrones((prev) => {
        const surviving = [];
        let hits = 0;
        for (const d of prev) {
          const nextX = d.x - stepSpeed;
          if (nextX <= 6) {
            hits += 1;
          } else {
            surviving.push({ ...d, x: nextX });
          }
        }
        if (hits > 0) {
          soundFX.keyError(soundEnabled);
          setShield((sh) => {
            const nextSh = Math.max(0, sh - hits * 20);
            if (nextSh <= 0) setStatus('over');
            return nextSh;
          });
        }
        return surviving;
      });
    }, 150);

    return () => {
      clearInterval(spawner);
      clearInterval(mover);
    };
  }, [status, difficulty, pool, soundEnabled]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const wpm = Math.round(destroyed * 1.6 * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy: Math.max(70, Math.min(100, shield)),
        durationSeconds: 75,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(35, Math.round(score / 15)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, destroyed, difficulty, gameMeta.slug, language, score, shield, onGameEnd]);

  const handleChange = (e) => {
    const val = e.target.value;
    setTyped(val);
    const cleaned = val.trim().normalize('NFC');
    const idx = drones.findIndex((d) => d.word.normalize('NFC') === cleaned);
    if (idx !== -1) {
      const target = drones[idx];
      setDrones((prev) => prev.filter((d) => d.id !== target.id));
      setDestroyed((c) => c + 1);
      setScore((s) => s + target.word.length * 20);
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
        <div className="px-2">
          <div className="small text-muted mb-1">Shield Integrity: {shield}%</div>
          <ProgressBar
            now={shield}
            variant={shield > 50 ? 'success' : shield > 25 ? 'warning' : 'danger'}
            style={{ height: 10 }}
          />
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-3" style={{ minHeight: 330 }}>
        {/* Shield Wall on Left */}
        <div
          className="position-absolute top-0 bottom-0 start-0"
          style={{
            width: 14,
            background: shield > 40 ? '#0EA5E9' : '#DC2626',
            boxShadow: '0 0 18px rgba(14,165,233,0.8)',
          }}
        />
        {drones.map((d) => {
          const locked = typed && d.word.startsWith(typed.trim());
          return (
            <div
              key={d.id}
              className={`tm-drone ${language === 'hi' ? 'font-hindi' : ''}`}
              style={{
                left: `${d.x}%`,
                top: `${16 + d.lane * 21}%`,
                transform: 'translateX(-50%)',
                borderColor: locked ? '#facc15' : '#fca5a5',
                background: locked ? '#7c3aed' : 'rgba(220,38,38,0.9)',
              }}
            >
              {d.word}
            </div>
          );
        })}

        <div
          className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-center"
          style={{ background: 'rgba(15,23,42,0.85)' }}
        >
          <input
            ref={inputRef}
            type="text"
            className={`form-control text-center ${language === 'hi' ? 'font-hindi' : ''}`}
            style={{ maxWidth: 340 }}
            value={typed}
            onChange={handleChange}
            placeholder="Type incoming drone word to destroy..."
            autoFocus
          />
        </div>
      </div>
    </GameShell>
  );
};

export default KeyboardDefenderGame;
