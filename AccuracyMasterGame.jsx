import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { PRACTICE_DATASETS } from '../utils/datasets.js';
import { compareUnicodeInput } from '../utils/grapheme.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const AccuracyMasterGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [passage, setPassage] = useState('');
  const [typed, setTyped] = useState('');
  const [precisionStreak, setPrecisionStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(75);
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);
  const prevLenRef = useRef(0);

  const startGame = () => {
    const src = PRACTICE_DATASETS[language].paragraphs;
    setPassage(src[Math.floor(Math.random() * src.length)]);
    setTyped('');
    setPrecisionStreak(0);
    setMaxStreak(0);
    setTimeLeft(difficulty === 'easy' ? 60 : difficulty === 'medium' ? 75 : 90);
    setFinalStats(null);
    prevLenRef.current = 0;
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

  const comp = compareUnicodeInput(passage, typed);
  const totalTyped = comp.correctChars + comp.incorrectChars;
  const accuracy = totalTyped > 0 ? Math.round((comp.correctChars / totalTyped) * 1000) / 10 : 100;
  const liveScore = Math.round(comp.correctChars * (accuracy / 100) * 10 + maxStreak * 5);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const dur = difficulty === 'easy' ? 60 : difficulty === 'medium' ? 75 : 90;
      const wpm = Math.round((comp.correctChars / 5 / (dur / 60)) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score: liveScore,
        wpm,
        accuracy,
        durationSeconds: dur,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(35, Math.round((accuracy / 100) * 90)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, comp.correctChars, difficulty, gameMeta.slug, language, liveScore, accuracy, onGameEnd]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    const nextComp = compareUnicodeInput(passage, val);
    if (nextComp.typedGraphemes.length > prevLenRef.current) {
      const idx = nextComp.typedGraphemes.length - 1;
      if (nextComp.typedGraphemes[idx] === nextComp.targetGraphemes[idx]) {
        const nextS = precisionStreak + 1;
        setPrecisionStreak(nextS);
        setMaxStreak((m) => Math.max(m, nextS));
        soundFX.keyHit(soundEnabled);
      } else {
        setPrecisionStreak(0);
        soundFX.keyError(soundEnabled);
      }
    }
    prevLenRef.current = nextComp.typedGraphemes.length;
    setTyped(val);
    if (nextComp.typedGraphemes.length >= nextComp.targetGraphemes.length) {
      setStatus('over');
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
      score={liveScore}
      timeLeft={timeLeft}
      extraHud={
        <div className="d-flex justify-content-around align-items-center">
          <div>
            <div className="small text-muted">Accuracy</div>
            <Badge bg={accuracy >= 96 ? 'success' : accuracy >= 90 ? 'warning' : 'danger'}>
              {accuracy}%
            </Badge>
          </div>
          <div>
            <div className="small text-muted">Zero-Error Streak</div>
            <Badge bg="primary">{precisionStreak} chars</Badge>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4">
        <div
          className={`p-3 rounded-3 mb-3 ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'}`}
          style={{ background: 'rgba(255,255,255,0.08)', fontSize: '1.12rem', lineHeight: 1.9 }}
        >
          {comp.statuses.map((s, idx) => (
            <span
              key={idx}
              style={{
                color:
                  s.status === 'correct'
                    ? '#4ade80'
                    : s.status === 'incorrect'
                    ? '#f87171'
                    : s.status === 'current'
                    ? '#60a5fa'
                    : '#cbd5e1',
              }}
            >
              {s.char}
            </span>
          ))}
        </div>
        <textarea
          ref={inputRef}
          rows={2}
          className={`form-control ${language === 'hi' ? 'font-hindi' : ''}`}
          value={typed}
          onChange={handleChange}
          placeholder="Focus on 100% precision — every error resets your streak..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default AccuracyMasterGame;
