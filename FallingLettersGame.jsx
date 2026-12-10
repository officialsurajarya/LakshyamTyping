import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const EN_LETTERS = 'asdfghjklqwertyuiopzxcvbnm'.split('');
const HI_LETTERS = ['अ', 'आ', 'इ', 'ई', 'उ', 'क', 'ख', 'ग', 'च', 'त', 'द', 'न', 'प', 'म', 'र', 'ल', 'स', 'ह'];

const FallingLettersGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [timeLeft, setTimeLeft] = useState(60);
  const [finalStats, setFinalStats] = useState(null);
  const [inputVal, setInputVal] = useState('');

  const canvasRef = useRef(null);
  const orbsRef = useRef([]);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const scoreRef = useRef(0);
  const inputRef = useRef(null);

  const pool = language === 'hi' ? HI_LETTERS : EN_LETTERS;

  const startGame = () => {
    orbsRef.current = [];
    hitsRef.current = 0;
    missesRef.current = 0;
    scoreRef.current = 0;
    setScore(0);
    setLives(5);
    setTimeLeft(difficulty === 'easy' ? 60 : difficulty === 'medium' ? 75 : 90);
    setFinalStats(null);
    setInputVal('');
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  // Countdown timer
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

  // Canvas animation loop
  useEffect(() => {
    if (status !== 'playing') return undefined;
    const speedBase = difficulty === 'easy' ? 1.1 : difficulty === 'medium' ? 1.7 : 2.4;
    const spawnMs = difficulty === 'easy' ? 1200 : difficulty === 'medium' ? 850 : 620;

    const spawner = setInterval(() => {
      const char = pool[Math.floor(Math.random() * pool.length)];
      orbsRef.current.push({
        id: Math.random(),
        char,
        x: 45 + Math.random() * 510,
        y: 16,
        vy: speedBase + Math.random() * 0.7,
        color: ['#2563EB', '#7C3AED', '#0EA5E9', '#16A34A', '#F59E0B'][
          Math.floor(Math.random() * 5)
        ],
      });
    }, spawnMs);

    let rafId;
    const render = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const nextOrbs = [];
        for (const orb of orbsRef.current) {
          orb.y += orb.vy;
          if (orb.y >= canvas.height - 20) {
            missesRef.current += 1;
            soundFX.keyError(soundEnabled);
            setLives((lv) => {
              if (lv <= 1) setStatus('over');
              return Math.max(0, lv - 1);
            });
            continue;
          }
          nextOrbs.push(orb);

          // Draw orb
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, 22, 0, Math.PI * 2);
          ctx.fillStyle = orb.color;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 20px Inter, "Noto Sans Devanagari", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(orb.char.toUpperCase(), orb.x, orb.y);
        }
        orbsRef.current = nextOrbs;
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
    };
  }, [status, difficulty, pool, soundEnabled]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const total = hitsRef.current + missesRef.current;
      const accuracy = total > 0 ? Math.round((hitsRef.current / total) * 100) : 100;
      const wpm = Math.round((hitsRef.current / 5) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score: scoreRef.current,
        wpm,
        accuracy,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(30, Math.round(scoreRef.current / 12)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, difficulty, gameMeta.slug, language, onGameEnd]);

  const handleInput = (e) => {
    if (status !== 'playing') return;
    const ch = Array.from(e.target.value).pop();
    setInputVal('');
    if (!ch) return;

    // Blast the lowest matching falling letter
    let matchIdx = -1;
    let maxY = -1;
    orbsRef.current.forEach((orb, idx) => {
      if (orb.char.toLowerCase() === ch.toLowerCase() && orb.y > maxY) {
        maxY = orb.y;
        matchIdx = idx;
      }
    });

    if (matchIdx !== -1) {
      orbsRef.current.splice(matchIdx, 1);
      hitsRef.current += 1;
      scoreRef.current += 25;
      setScore(scoreRef.current);
      soundFX.wordPop(soundEnabled);
    } else {
      missesRef.current += 1;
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
            <div className="small text-muted">Lives</div>
            <Badge bg={lives > 2 ? 'success' : 'danger'}>{'❤ '.repeat(lives) || '0'}</Badge>
          </div>
          <div>
            <div className="small text-muted">Blasted</div>
            <div className="fw-bold">{hitsRef.current}</div>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-3 text-center">
        <canvas
          ref={canvasRef}
          width={600}
          height={320}
          className="w-100"
          style={{ maxWidth: 600, background: 'rgba(15,23,42,0.45)', borderRadius: 12 }}
        />
        <div className="mt-2 d-flex justify-content-center">
          <input
            ref={inputRef}
            type="text"
            className="form-control text-center"
            style={{ maxWidth: 260 }}
            value={inputVal}
            onChange={handleInput}
            placeholder="Type falling letters..."
            autoFocus
          />
        </div>
      </div>
    </GameShell>
  );
};

export default FallingLettersGame;
