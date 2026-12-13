import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const EN_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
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
  const arenaRef = useRef(null);
  const orbsRef = useRef([]);
  const hitsRef = useRef(0);
  const charsTypedRef = useRef(0);
  const missesRef = useRef(0);
  const scoreRef = useRef(0);
  const inputRef = useRef(null);

  const pool = language === 'hi' ? HI_LETTERS : EN_LETTERS;

  const startGame = () => {
    orbsRef.current = [];
    hitsRef.current = 0;
    charsTypedRef.current = 0;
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
    const speedBase = difficulty === 'easy' ? 0.28 : difficulty === 'medium' ? 0.44 : 0.65;
    const spawnMs = difficulty === 'easy' ? 1500 : difficulty === 'medium' ? 1100 : 800;
    const ORB_RADIUS = 26;

    const syncCanvasSize = () => {
      const canvas = canvasRef.current;
      const arena = arenaRef.current;
      if (!canvas || !arena) return;
      const nextWidth = Math.max(320, Math.floor(arena.clientWidth));
      const nextHeight = Math.max(280, Math.floor(arena.clientHeight));
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        for (const orb of orbsRef.current) {
          orb.x = Math.min(Math.max(orb.x, ORB_RADIUS + 12), Math.max(ORB_RADIUS + 12, nextWidth - ORB_RADIUS - 12));
        }
      }
    };

    syncCanvasSize();
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined' && arenaRef.current) {
      resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(arenaRef.current);
    }
    window.addEventListener('resize', syncCanvasSize);

    const spawner = setInterval(() => {
      const char = pool[Math.floor(Math.random() * pool.length)];
      const canvasWidth = canvasRef.current?.width || 900;
      const minX = ORB_RADIUS + 16;
      const maxX = Math.max(minX + 10, canvasWidth - ORB_RADIUS - 16);
      orbsRef.current.push({
        id: Math.random(),
        char,
        x: minX + Math.random() * (maxX - minX),
        y: ORB_RADIUS + 4,
        vy: speedBase + Math.random() * 0.12,
        color: ['#2563EB', '#7C3AED', '#0EA5E9', '#16A34A', '#F59E0B'][
          Math.floor(Math.random() * 5)
        ],
      });
    }, spawnMs);

    let rafId;
    let lastTime = performance.now();
    const render = (now) => {
      const dt = Math.min(3, Math.max(0.2, (now - lastTime) / 16.67));
      lastTime = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const nextOrbs = [];
        for (const orb of orbsRef.current) {
          orb.y += orb.vy * dt;
          if (orb.y >= canvas.height - ORB_RADIUS) {
            missesRef.current += 1;
            soundFX.keyError(soundEnabled);
            setLives((lv) => {
              if (lv <= 1) setStatus('over');
              return Math.max(0, lv - 1);
            });
            continue;
          }
          nextOrbs.push(orb);

          // Draw circular orb
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, ORB_RADIUS, 0, Math.PI * 2);
          ctx.fillStyle = orb.color;
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 21px Inter, "Noto Sans Devanagari", sans-serif';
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
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [status, difficulty, pool, soundEnabled]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const total = hitsRef.current + missesRef.current;
      const accuracy = total > 0 ? Math.round((hitsRef.current / total) * 100) : 100;
      const wpm = Math.round((charsTypedRef.current / 5) * 10) / 10;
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
      charsTypedRef.current += 1;
      scoreRef.current += 25;
      setScore(scoreRef.current);
      soundFX.wordPop(soundEnabled);
    } else {
      missesRef.current += 1;
      scoreRef.current = Math.max(0, scoreRef.current - 10);
      setScore(scoreRef.current);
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
      <div
        className="tm-game-arena p-3 text-center position-relative"
        onClick={() => inputRef.current?.focus()}
        style={{ cursor: 'text' }}
      >
        <div
          ref={arenaRef}
          style={{
            width: '100%',
            height: 'clamp(340px, 60vh, 640px)',
            background: 'rgba(15,23,42,0.45)',
            borderRadius: 12,
            overflow: 'hidden',
          }}
        >
          <canvas
            ref={canvasRef}
            className="d-block w-100 h-100"
          />
        </div>
        <input
          ref={inputRef}
          type="text"
          className="tm-keylane-hidden-input"
          value={inputVal}
          onChange={handleInput}
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default FallingLettersGame;
