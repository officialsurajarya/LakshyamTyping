import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { compareUnicodeInput } from '../utils/grapheme.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const SentenceSprintGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const [timeLeft, setTimeLeft] = useState(50);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const sentences = GAME_WORD_POOLS[language].sentences;
  const currentSentence = sentences[sentenceIdx % sentences.length];
  const bonusSec = difficulty === 'easy' ? 7 : difficulty === 'medium' ? 5 : 3;

  const startGame = () => {
    setScore(0);
    setCompleted(0);
    setTotalChars(0);
    setTimeLeft(difficulty === 'easy' ? 60 : difficulty === 'medium' ? 50 : 40);
    setSentenceIdx(0);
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
      const wpm = Math.round((totalChars / 5) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy: 96,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(35, Math.round(score / 15)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, totalChars, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);
    if (val.normalize('NFC') === currentSentence.normalize('NFC')) {
      setCompleted((c) => c + 1);
      setTotalChars((tc) => tc + currentSentence.length);
      setScore((s) => s + currentSentence.length * 10);
      setTimeLeft((t) => t + bonusSec);
      setSentenceIdx((i) => i + 1);
      setTyped('');
      soundFX.wordPop(soundEnabled);
    }
  };

  const comp = compareUnicodeInput(currentSentence, typed);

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
            <div className="small text-muted">Completed</div>
            <Badge bg="success">{completed} sentences</Badge>
          </div>
          <div>
            <div className="small text-muted">Time Bonus</div>
            <Badge bg="warning" text="dark">+{bonusSec}s / sentence</Badge>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column justify-content-center">
        <div
          className={`p-3 rounded-3 mb-3 ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'}`}
          style={{ background: 'rgba(255,255,255,0.08)', fontSize: '1.3rem', lineHeight: 1.9 }}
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
                    : '#e2e8f0',
              }}
            >
              {s.char}
            </span>
          ))}
        </div>
        <input
          ref={inputRef}
          type="text"
          className={`form-control form-control-lg ${language === 'hi' ? 'font-hindi' : ''}`}
          value={typed}
          onChange={handleChange}
          placeholder="Sprint through the sentence before time runs out..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default SentenceSprintGame;
