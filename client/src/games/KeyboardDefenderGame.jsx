import React, { useState, useEffect, useRef } from 'react';
import { ProgressBar, Button } from 'react-bootstrap';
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
  const [isJumping, setIsJumping] = useState(false);
  const [activeCloudId, setActiveCloudId] = useState(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [autoSpeedBonus, setAutoSpeedBonus] = useState(0);
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);
  const dronesRef = useRef([]);
  const activeCloudIdRef = useRef(null);
  const isJumpingRef = useRef(false);
  const jumpTimerRef = useRef(null);
  const speedMultiplierRef = useRef(1.0);
  const autoSpeedBonusRef = useRef(0);

  const pool = GAME_WORD_POOLS[language][difficulty] || GAME_WORD_POOLS[language].medium;

  const startGame = () => {
    setScore(0);
    setShield(100);
    setDestroyed(0);
    autoSpeedBonusRef.current = 0;
    setAutoSpeedBonus(0);
    setTimeLeft(difficulty === 'easy' ? 75 : 90);
    dronesRef.current = [];
    setDrones([]);
    activeCloudIdRef.current = null;
    setActiveCloudId(null);
    setTyped('');
    isJumpingRef.current = false;
    setIsJumping(false);
    if (jumpTimerRef.current) clearTimeout(jumpTimerRef.current);
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const triggerJump = () => {
    if (status !== 'playing') return;
    isJumpingRef.current = true;
    setIsJumping(true);
    soundFX.keyHit(soundEnabled);

    const activeClouds = dronesRef.current
      .filter((d) => !d.dodged)
      .sort((a, b) => a.x - b.x);

    if (activeClouds.length > 0) {
      const currentIdx = activeClouds.findIndex((c) => c.id === activeCloudIdRef.current);
      const nextCloud = activeClouds[(currentIdx + 1) % activeClouds.length];
      if (nextCloud) {
        // Clear partial progress on old cloud when jumping to another cloud
        const updated = dronesRef.current.map((d) =>
          d.id !== nextCloud.id && d.typedCount > 0 ? { ...d, typedCount: 0 } : d
        );
        dronesRef.current = updated;
        setDrones(updated);
        activeCloudIdRef.current = nextCloud.id;
        setActiveCloudId(nextCloud.id);
      }
    }

    if (jumpTimerRef.current) clearTimeout(jumpTimerRef.current);
    jumpTimerRef.current = setTimeout(() => {
      isJumpingRef.current = false;
      setIsJumping(false);
    }, 380);
  };

  const adjustSpeed = (delta) => {
    setSpeedMultiplier((prev) => {
      const next = Math.round(Math.min(2.5, Math.max(0.5, prev + delta)) * 100) / 100;
      speedMultiplierRef.current = next;
      return next;
    });
    inputRef.current?.focus();
  };

  const adjustAutoSpeed = (delta) => {
    setAutoSpeedBonus((prev) => {
      const next = Math.round(Math.min(1.0, Math.max(-0.35, prev + delta)) * 100) / 100;
      autoSpeedBonusRef.current = next;
      return next;
    });
  };

  useEffect(() => () => {
    if (jumpTimerRef.current) clearTimeout(jumpTimerRef.current);
  }, []);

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
    const spawnMs = difficulty === 'easy' ? 3600 : difficulty === 'medium' ? 2800 : 2200;
    const baseSpeedPerSec = difficulty === 'easy' ? 4.5 : difficulty === 'medium' ? 7 : 10;

    const spawner = setInterval(() => {
      const word = pool[Math.floor(Math.random() * pool.length)];
      const next = [
        ...dronesRef.current,
        { id: Date.now() + Math.random(), word, typedCount: 0, x: 92, lane: Math.floor(Math.random() * 4) },
      ];
      dronesRef.current = next;
      setDrones(next);
    }, spawnMs);

    let rafId;
    let lastTime = performance.now();
    const tick = (now) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (dronesRef.current.length > 0) {
        const effectiveSpeed =
          baseSpeedPerSec * Math.max(0.35, speedMultiplierRef.current + autoSpeedBonusRef.current);
        const surviving = [];
        let hits = 0;
        let dodged = 0;
        for (const d of dronesRef.current) {
          const nextX = d.x - effectiveSpeed * dtSec;
          if (nextX <= 13 && isJumpingRef.current && !d.dodged) {
            dodged += 1;
            surviving.push({ ...d, x: nextX, dodged: true });
          } else if (nextX <= 4) {
            if (!d.dodged) hits += 1;
          } else {
            surviving.push({ ...d, x: nextX });
          }
        }
        dronesRef.current = surviving;
        setDrones(surviving);

        if (dodged > 0) {
          setScore((s) => s + dodged * 15);
          soundFX.wordPop(soundEnabled);
        }

        if (hits > 0) {
          soundFX.keyError(soundEnabled);
          adjustAutoSpeed(-0.08 * hits);
          setShield((sh) => {
            const nextSh = Math.max(0, sh - hits * 20);
            if (nextSh <= 0) setStatus('over');
            return nextSh;
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      clearInterval(spawner);
      cancelAnimationFrame(rafId);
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

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      triggerJump();
    }
  };

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped('');
    const ch = Array.from(val).pop();
    if (!ch || ch === ' ') return;

    const currentList = dronesRef.current;
    const lockedIdx = currentList.findIndex(
      (d) => !d.dodged && (d.id === activeCloudIdRef.current || d.typedCount > 0)
    );

    if (lockedIdx !== -1) {
      const target = currentList[lockedIdx];
      const expected = target.word[target.typedCount];
      if (expected && expected.normalize('NFC').toLowerCase() === ch.normalize('NFC').toLowerCase()) {
        const nextCount = target.typedCount + 1;
        if (nextCount >= target.word.length) {
          const next = currentList.filter((d) => d.id !== target.id);
          dronesRef.current = next;
          setDrones(next);
          if (activeCloudIdRef.current === target.id) {
            const nextTarget = [...next].filter((d) => !d.dodged).sort((a, b) => a.x - b.x)[0];
            activeCloudIdRef.current = nextTarget ? nextTarget.id : null;
            setActiveCloudId(activeCloudIdRef.current);
          }
          setDestroyed((c) => c + 1);
          adjustAutoSpeed(0.03);
          setScore((s) => s + target.word.length * 20);
          soundFX.wordPop(soundEnabled);
        } else {
          const next = currentList.map((d) => (d.id === target.id ? { ...d, typedCount: nextCount } : d));
          dronesRef.current = next;
          setDrones(next);
          activeCloudIdRef.current = target.id;
          setActiveCloudId(target.id);
          soundFX.keyHit(soundEnabled);
        }
      } else {
        adjustAutoSpeed(-0.04);
        soundFX.keyError(soundEnabled);
      }
      return;
    }

    // Lock the closest (leftmost) cloud whose first character matches
    let matchIdx = -1;
    let minX = Infinity;
    currentList.forEach((d, idx) => {
      if (!d.dodged && d.word[0]?.normalize('NFC').toLowerCase() === ch.normalize('NFC').toLowerCase() && d.x < minX) {
        minX = d.x;
        matchIdx = idx;
      }
    });

    if (matchIdx !== -1) {
      const target = currentList[matchIdx];
      if (target.word.length <= 1) {
        const next = currentList.filter((d) => d.id !== target.id);
        dronesRef.current = next;
        setDrones(next);
        activeCloudIdRef.current = null;
        setActiveCloudId(null);
        setDestroyed((c) => c + 1);
        adjustAutoSpeed(0.03);
        setScore((s) => s + target.word.length * 20);
        soundFX.wordPop(soundEnabled);
      } else {
        const next = currentList.map((d) => (d.id === target.id ? { ...d, typedCount: 1 } : d));
        dronesRef.current = next;
        setDrones(next);
        activeCloudIdRef.current = target.id;
        setActiveCloudId(target.id);
        soundFX.keyHit(soundEnabled);
      }
    } else {
      adjustAutoSpeed(-0.04);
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
        <div className="px-2 d-flex align-items-center justify-content-between gap-3">
          <div className="flex-grow-1">
            <div className="small text-muted mb-1">Shield Integrity: {shield}%</div>
            <ProgressBar
              now={shield}
              variant={shield > 50 ? 'success' : shield > 25 ? 'warning' : 'danger'}
              style={{ height: 10 }}
            />
          </div>
          <div className="d-flex align-items-center gap-1 flex-shrink-0">
            <Button
              size="sm"
              variant="outline-light"
              onClick={() => adjustSpeed(-0.15)}
              disabled={speedMultiplier <= 0.5}
              title="Decrease Speed"
              style={{ lineHeight: 1, padding: '4px 9px' }}
            >
              -
            </Button>
            <span className="small fw-semibold px-1 text-nowrap" title="Manual + Auto Typing Speed">
              {Math.max(0.35, speedMultiplier + autoSpeedBonus).toFixed(2)}x
            </span>
            <Button
              size="sm"
              variant="outline-light"
              onClick={() => adjustSpeed(0.15)}
              disabled={speedMultiplier >= 2.5}
              title="Increase Speed"
              style={{ lineHeight: 1, padding: '4px 9px' }}
            >
              +
            </Button>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div
        className="tm-game-arena p-3 position-relative"
        onClick={() => inputRef.current?.focus()}
        style={{
          height: 'clamp(380px, 72vh, 760px)',
          background: 'linear-gradient(180deg, #0b1f4d 0%, #1d4ed8 58%, #0f172a 100%)',
          overflow: 'hidden',
          cursor: 'text',
        }}
      >
        <style>{`
          .kd-cloud {
            position: absolute;
            min-width: 112px;
            padding: 10px 22px;
            border-radius: 999px;
            font-weight: 700;
            font-size: 1rem;
            text-align: center;
            box-shadow: 0 10px 24px rgba(15, 23, 42, 0.32);
            z-index: 2;
          }
          .kd-cloud::before,
          .kd-cloud::after {
            content: '';
            position: absolute;
            background: inherit;
            border-radius: 50%;
            z-index: -1;
          }
          .kd-cloud::before {
            width: 44px;
            height: 44px;
            top: -18px;
            left: 16px;
          }
          .kd-cloud::after {
            width: 54px;
            height: 54px;
            top: -22px;
            right: 16px;
          }
          @keyframes kdCloudHop {
            0% { transform: translate3d(-50%, 0, 0) scale(1); }
            45% { transform: translate3d(-50%, -12px, 0) scale(1.08); }
            100% { transform: translate3d(-50%, 0, 0) scale(1); }
          }
          .kd-cloud-active {
            animation: kdCloudHop 0.28s ease-out;
          }
        `}</style>

        <div className="text-center small fw-semibold text-warning mb-2" style={{ position: 'relative', zIndex: 4 }}>
          TYPE WORD INSIDE CLOUD • PRESS SPACE TO JUMP FROM CLOUD TO CLOUD
        </div>

        {/* Shield Wall on Left */}
        <div
          className="position-absolute top-0 bottom-0 start-0"
          style={{
            width: 12,
            background: shield > 40 ? '#38bdf8' : '#ef4444',
            boxShadow: '0 0 18px rgba(56,189,248,0.8)',
          }}
        />

        {drones.map((d) => {
          const locked = d.id === activeCloudId || d.typedCount > 0;
          const typedPart = d.word.slice(0, d.typedCount);
          const restPart = d.word.slice(d.typedCount);
          return (
            <div
              key={d.id}
              className={`kd-cloud ${locked && isJumping ? 'kd-cloud-active' : ''} ${
                language === 'hi' ? 'font-hindi' : 'font-mono-typing'
              }`}
              style={{
                left: `${d.x}%`,
                top: `${16 + d.lane * 19}%`,
                transform: 'translate3d(-50%, 0, 0)',
                willChange: 'left',
                opacity: d.dodged ? 0.35 : 1,
                background: locked
                  ? 'linear-gradient(180deg, #fef08a, #facc15)'
                  : 'linear-gradient(180deg, #ffffff, #dbeafe)',
                color: '#0f172a',
                border: locked ? '2.5px solid #eab308' : '2px solid #93c5fd',
              }}
            >
              {typedPart && <span style={{ color: '#15803d', textDecoration: 'underline' }}>{typedPart}</span>}
              <span>{restPart}</span>
            </div>
          );
        })}

        <input
          ref={inputRef}
          type="text"
          className="tm-keylane-hidden-input"
          value={typed}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          aria-label="Keyboard Defender typing input"
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default KeyboardDefenderGame;
