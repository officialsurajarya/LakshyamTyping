import React, { useState, useEffect, useRef } from 'react';
import { Badge, ProgressBar } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const SurvivalTypingGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [hearts, setHearts] = useState(3);
  const [cleared, setCleared] = useState(0);
  const [fuse, setFuse] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [word, setWord] = useState('');
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pickWordForWave = (w) => {
    const tier = w < 3 ? 'easy' : w < 6 ? 'medium' : 'hard';
    const list = GAME_WORD_POOLS[language][tier];
    return list[Math.floor(Math.random() * list.length)];
  };

  const startGame = () => {
    setScore(0);
    setWave(1);
    setHearts(3);
    setCleared(0);
    setFuse(100);
    setElapsed(0);
    setWord(pickWordForWave(1));
    setTyped('');
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const baseDrain = difficulty === 'easy' ? 1.1 : difficulty === 'medium' ? 1.7 : 2.4;
    const drain = baseDrain + (wave - 1) * 0.25;

    const tick = setInterval(() => {
      setFuse((prev) => {
        if (prev - drain <= 0) {
          soundFX.keyError(soundEnabled);
          setHearts((h) => {
            if (h <= 1) setStatus('over');
            return Math.max(0, h - 1);
          });
          setWord(pickWordForWave(wave));
          setTyped('');
          return 100;
        }
        return prev - drain;
      });
    }, 150);

    const secTimer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      clearInterval(tick);
      clearInterval(secTimer);
    };
  }, [status, difficulty, wave, language, soundEnabled]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const wpm = Math.round((cleared * 1.4 / Math.max(0.5, elapsed / 60)) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy: Math.min(100, Math.round((cleared / Math.max(1, cleared + 3)) * 100)),
        levelReached: wave,
        durationSeconds: Math.max(5, elapsed),
      };
      setFinalStats({ ...payload, xpEarned: Math.max(35, Math.round(score / 14)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, cleared, elapsed, wave, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);
    if (val.trim().normalize('NFC') === word.normalize('NFC')) {
      const nextCleared = cleared + 1;
      const nextWave = Math.floor(nextCleared / 5) + 1;
      setCleared(nextCleared);
      setWave(nextWave);
      setScore((s) => s + word.length * 15 * nextWave);
      setWord(pickWordForWave(nextWave));
      setTyped('');
      setFuse(100);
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
      timeLeft={elapsed}
      extraHud={
        <div className="d-flex justify-content-around align-items-center">
          <div>
            <div className="small text-muted">Wave</div>
            <Badge bg="danger">Wave {wave}</Badge>
          </div>
          <div>
            <div className="small text-muted">Hearts</div>
            <span>{'❤️ '.repeat(hearts) || '💔'}</span>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center">
        <div className="w-100 mb-4" style={{ maxWidth: 420 }}>
          <div className="small text-warning mb-1 text-center">WORD FUSE — BEAT THE CLOCK!</div>
          <ProgressBar
            now={fuse}
            variant={fuse > 50 ? 'success' : fuse > 25 ? 'warning' : 'danger'}
            style={{ height: 12 }}
          />
        </div>
        <div
          className={`display-5 fw-bold mb-4 ${language === 'hi' ? 'font-hindi' : ''}`}
          style={{ letterSpacing: '0.04em' }}
        >
          {word}
        </div>
        <input
          ref={inputRef}
          type="text"
          className={`form-control form-control-lg text-center ${language === 'hi' ? 'font-hindi' : ''}`}
          style={{ maxWidth: 340 }}
          value={typed}
          onChange={handleChange}
          placeholder="Type before the fuse burns out..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default SurvivalTypingGame;
