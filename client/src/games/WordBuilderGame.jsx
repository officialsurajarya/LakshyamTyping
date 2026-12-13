import React, { useState, useEffect, useRef } from 'react';
import { Badge } from 'react-bootstrap';
import GameShell from './GameShell.jsx';
import { GAME_WORD_POOLS } from '../utils/datasets.js';
import { splitGraphemes } from '../utils/grapheme.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const WordBuilderGame = ({ gameMeta, onGameEnd }) => {
  const { soundEnabled, typingLanguage } = useTheme();
  const [difficulty, setDifficulty] = useState('medium');
  const [language, setLanguage] = useState(typingLanguage);
  const [status, setStatus] = useState('idle');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wordsBuilt, setWordsBuilt] = useState(0);
  const [charsCorrect, setCharsCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentWord, setCurrentWord] = useState('');
  const [typed, setTyped] = useState('');
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language][difficulty] || GAME_WORD_POOLS[language].medium;
  const pickWord = () => pool[Math.floor(Math.random() * pool.length)];

  const startGame = () => {
    setScore(0);
    setStreak(0);
    setWordsBuilt(0);
    setCharsCorrect(0);
    setTimeLeft(60);
    setCurrentWord(pickWord());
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
      const wpm = Math.round((charsCorrect / 5) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy: 96,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(30, Math.round(score / 18)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, charsCorrect, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setTyped(val);

    if (val.trim().normalize('NFC') === currentWord.normalize('NFC')) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setWordsBuilt((w) => w + 1);
      setCharsCorrect((c) => c + currentWord.length);
      setScore((s) => s + currentWord.length * 15 + nextStreak * 10);
      if (nextStreak % 5 === 0) {
        setTimeLeft((t) => t + 4);
      }
      soundFX.wordPop(soundEnabled);
      setCurrentWord(pickWord());
      setTyped('');
    }
  };

  const targetTiles = splitGraphemes(currentWord);
  const typedTiles = splitGraphemes(typed);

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
            <div className="small text-muted">Streak</div>
            <Badge bg="success">{streak} 🔥</Badge>
          </div>
          <div>
            <div className="small text-muted">Words Built</div>
            <div className="fw-bold">{wordsBuilt}</div>
          </div>
        </div>
      }
      onStart={startGame}
      onPauseToggle={() => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))}
      onRestart={startGame}
      finalStats={finalStats}
    >
      <div className="tm-game-arena p-4 d-flex flex-column align-items-center justify-content-center">
        <div className="small text-warning mb-3">
          Every 5-word streak awards +4 bonus seconds!
        </div>
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
          {targetTiles.map((g, idx) => {
            const matched = typedTiles[idx] === g;
            const wrong = typedTiles[idx] && typedTiles[idx] !== g;
            return (
              <div
                key={idx}
                className={`rounded-3 d-flex align-items-center justify-content-center fw-bold ${
                  language === 'hi' ? 'font-hindi' : ''
                }`}
                style={{
                  minWidth: 52,
                  height: 62,
                  padding: '0 10px',
                  fontSize: '1.6rem',
                  background: matched ? '#16A34A' : wrong ? '#DC2626' : '#334155',
                  border: '2px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.12s ease',
                }}
              >
                {g}
              </div>
            );
          })}
        </div>
        <input
          ref={inputRef}
          type="text"
          className={`form-control text-center ${language === 'hi' ? 'font-hindi' : ''}`}
          style={{ maxWidth: 320, fontSize: '1.2rem' }}
          value={typed}
          onChange={handleChange}
          placeholder="Build the word above..."
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default WordBuilderGame;
