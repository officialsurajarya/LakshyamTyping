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
  const [timerStarted, setTimerStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wordsBuilt, setWordsBuilt] = useState(0);
  const [charsCorrect, setCharsCorrect] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const [prevWordRow, setPrevWordRow] = useState(null); // { tiles: [], mistakeIndices: {} }
  const [currentWord, setCurrentWord] = useState('');
  const [nextWord, setNextWord] = useState('');
  const [cursor, setCursor] = useState(0);
  const [mistakeOnCurrent, setMistakeOnCurrent] = useState(false);
  const [mistakeIndices, setMistakeIndices] = useState({});
  const [inputVal, setInputVal] = useState('');
  const [floatBonus, setFloatBonus] = useState(null); // { id, text }
  const [finalStats, setFinalStats] = useState(null);
  const inputRef = useRef(null);

  const pool = GAME_WORD_POOLS[language][difficulty] || GAME_WORD_POOLS[language].medium;
  const pickWord = (exclude = '') => {
    if (pool.length <= 1) return pool[0] || 'word';
    let candidate = pool[Math.floor(Math.random() * pool.length)];
    if (candidate === exclude) {
      candidate = pool[(pool.indexOf(candidate) + 1) % pool.length];
    }
    return candidate;
  };

  const startGame = () => {
    const first = pickWord();
    const second = pickWord(first);
    setScore(0);
    setStreak(0);
    setWordsBuilt(0);
    setCharsCorrect(0);
    setMistakes(0);
    setTimeLeft(60);
    setTimerStarted(false);
    setPrevWordRow(null);
    setCurrentWord(first);
    setNextWord(second);
    setCursor(0);
    setMistakeOnCurrent(false);
    setMistakeIndices({});
    setInputVal('');
    setFloatBonus(null);
    setFinalStats(null);
    setStatus('playing');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (status !== 'playing' || !timerStarted) return undefined;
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
  }, [status, timerStarted]);

  useEffect(() => {
    if (status === 'over' && !finalStats) {
      const total = charsCorrect + mistakes;
      const accuracy = total > 0 ? Math.round((charsCorrect / total) * 100) : 100;
      const wpm = Math.round((charsCorrect / 5) * 10) / 10;
      const payload = {
        gameSlug: gameMeta.slug,
        language,
        difficulty,
        score,
        wpm,
        accuracy,
        durationSeconds: 60,
      };
      setFinalStats({ ...payload, xpEarned: Math.max(30, Math.round(score / 18)) });
      onGameEnd?.(payload);
    }
  }, [status, finalStats, charsCorrect, mistakes, difficulty, gameMeta.slug, language, score, onGameEnd]);

  const targetTiles = splitGraphemes(currentWord);

  const handleChange = (e) => {
    if (status !== 'playing') return;
    const val = e.target.value;
    setInputVal('');
    const ch = Array.from(val).pop();
    if (!ch) return;

    if (!timerStarted) setTimerStarted(true);

    const expected = targetTiles[cursor] || '';
    if (!expected) return;

    if (ch.normalize('NFC') === expected.normalize('NFC')) {
      setMistakeOnCurrent(false);
      setCharsCorrect((c) => c + 1);
      soundFX.keyHit(soundEnabled);

      if (cursor + 1 >= targetTiles.length) {
        const hadWordMistake = Object.keys(mistakeIndices).length > 0 || mistakeOnCurrent;
        const nextStreak = hadWordMistake ? 0 : streak + 1;
        const earned = targetTiles.length * 15 + nextStreak * 10;
        const gotTimeBonus = nextStreak > 0 && nextStreak % 5 === 0;
        setStreak(nextStreak);
        setWordsBuilt((w) => w + 1);
        setScore((s) => s + earned);
        if (gotTimeBonus) {
          setTimeLeft((t) => t + 4);
        }
        setFloatBonus({
          id: Date.now() + Math.random(),
          text: gotTimeBonus ? `+${earned} pts • +4s BONUS!` : `+${earned} pts`,
          isBonus: gotTimeBonus,
        });
        soundFX.wordPop(soundEnabled);

        setPrevWordRow({ tiles: targetTiles, mistakeIndices });
        setCurrentWord(nextWord);
        setNextWord(pickWord(nextWord));
        setCursor(0);
        setMistakeIndices({});
        setMistakeOnCurrent(false);
      } else {
        setCursor((c) => c + 1);
      }
    } else {
      if (!mistakeOnCurrent) {
        setMistakeOnCurrent(true);
        setMistakes((m) => m + 1);
        setStreak(0);
        setMistakeIndices((prev) => ({ ...prev, [cursor]: true }));
      }
      soundFX.keyError(soundEnabled);
    }
  };

  const nextTiles = splitGraphemes(nextWord);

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
      <div
        className="tm-game-arena position-relative p-4 d-flex flex-column align-items-center justify-content-center gap-3"
        onClick={() => inputRef.current?.focus()}
        style={{ cursor: 'text', minHeight: 400, overflow: 'hidden' }}
      >
        <style>{`
          @keyframes wbSlideUpPrev {
            0% { opacity: 0.9; transform: translateY(24px) scale(1.06); }
            100% { opacity: 0.45; transform: translateY(0) scale(1); }
          }
          @keyframes wbSlideUpActive {
            0% { opacity: 0.55; transform: translateY(26px) scale(0.92); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes wbSlideUpNext {
            0% { opacity: 0; transform: translateY(20px) scale(0.95); }
            100% { opacity: 0.6; transform: translateY(0) scale(1); }
          }
          @keyframes wbTilePop {
            0% { transform: scale(1.18); }
            100% { transform: scale(1); }
          }
          @keyframes wbTileShake {
            0%, 100% { transform: scale(1.1) translateX(0); }
            25% { transform: scale(1.1) translateX(-5px); }
            50% { transform: scale(1.1) translateX(5px); }
            75% { transform: scale(1.1) translateX(-4px); }
          }
          @keyframes wbFloatUp {
            0% { opacity: 0; transform: translateY(10px) scale(0.9); }
            20% { opacity: 1; transform: translateY(0) scale(1.05); }
            100% { opacity: 0; transform: translateY(-28px) scale(1); }
          }
          .wb-row-prev { animation: wbSlideUpPrev 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
          .wb-row-active { animation: wbSlideUpActive 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
          .wb-row-next { animation: wbSlideUpNext 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
          .wb-tile-pop { animation: wbTilePop 0.18s ease-out; }
          .wb-tile-shake { animation: wbTileShake 0.24s ease-in-out; }
          .wb-float-bonus { animation: wbFloatUp 0.9s ease-out forwards; pointer-events: none; }
        `}</style>

        <div className="small text-info fw-semibold">
          {timerStarted
            ? 'TYPE THE MIDDLE ROW • EVERY 5-WORD STREAK ADDS +4s'
            : 'PRESS THE FIRST HIGHLIGHTED LETTER TO START'}
        </div>

        {floatBonus && (
          <div
            key={floatBonus.id}
            className={`wb-float-bonus fw-bold px-3 py-1 rounded-pill ${
              floatBonus.isBonus ? 'bg-warning text-dark' : 'bg-success text-white'
            }`}
            style={{ position: 'absolute', top: 48, zIndex: 5, fontSize: '0.85rem' }}
          >
            {floatBonus.text}
          </div>
        )}

        {/* Row 1: Previous Completed Word */}
        <div
          key={`prev-${wordsBuilt}`}
          className="wb-row-prev d-flex flex-wrap justify-content-center gap-2"
          style={{ minHeight: 50, opacity: 0.45 }}
        >
          {prevWordRow ? (
            prevWordRow.tiles.map((g, idx) => {
              const wasMissed = prevWordRow.mistakeIndices[idx];
              return (
                <div
                  key={idx}
                  className={`rounded-3 d-flex align-items-center justify-content-center fw-bold ${
                    language === 'hi' ? 'font-hindi' : 'font-mono-typing'
                  }`}
                  style={{
                    minWidth: 44,
                    height: 48,
                    padding: '0 8px',
                    fontSize: '1.25rem',
                    background: wasMissed ? 'rgba(220, 38, 38, 0.35)' : 'rgba(22, 163, 74, 0.28)',
                    border: wasMissed ? '1.5px solid #ef4444' : '1.5px solid #22c55e',
                    color: wasMissed ? '#fca5a5' : '#86efac',
                  }}
                >
                  {g}
                </div>
              );
            })
          ) : (
            <div className="small text-muted align-self-center">Previous word appears here</div>
          )}
        </div>

        {/* Row 2 (Middle): Active Word */}
        <div key={`active-${wordsBuilt}`} className="wb-row-active tm-keylane-group justify-content-center">
          {targetTiles.map((g, idx) => {
            const isCurrent = idx === cursor;
            const isTyped = idx < cursor;
            const wasMissed = mistakeIndices[idx];

            let bg = '#1e293b';
            let border = '1.5px solid #475569';
            let color = '#ffffff';

            if (isCurrent) {
              bg = mistakeOnCurrent
                ? 'linear-gradient(135deg, #ef4444, #991b1b)'
                : 'linear-gradient(135deg, #1d4ed8, #0b1f4d)';
              border = mistakeOnCurrent ? '2.5px solid #fca5a5' : '2.5px solid #facc15';
            } else if (isTyped) {
              bg = wasMissed ? 'rgba(220, 38, 38, 0.38)' : 'rgba(22, 163, 74, 0.3)';
              border = wasMissed ? '2px solid #ef4444' : '2px solid #22c55e';
              color = wasMissed ? '#fca5a5' : '#86efac';
            }

            return (
              <div
                key={idx}
                className={`rounded-3 d-flex align-items-center justify-content-center fw-bold ${
                  language === 'hi' ? 'font-hindi' : 'font-mono-typing'
                } ${isTyped ? 'wb-tile-pop' : ''} ${isCurrent && mistakeOnCurrent ? 'wb-tile-shake' : ''}`}
                style={{
                  minWidth: 58,
                  height: 70,
                  padding: '0 12px',
                  fontSize: '1.85rem',
                  background: bg,
                  border,
                  color,
                  transform: isCurrent ? 'scale(1.1) translateY(-2px)' : 'scale(1)',
                  boxShadow: isCurrent
                    ? mistakeOnCurrent
                      ? '0 0 20px rgba(239, 68, 68, 0.5)'
                      : '0 0 20px rgba(250, 204, 21, 0.45)'
                    : 'none',
                  transition: 'all 0.12s ease',
                }}
              >
                {g}
              </div>
            );
          })}
        </div>

        {/* Row 3: Next Upcoming Word */}
        <div
          key={`next-${wordsBuilt}`}
          className="wb-row-next d-flex flex-wrap justify-content-center gap-2"
          style={{ minHeight: 50, opacity: 0.6 }}
        >
          {nextTiles.map((g, idx) => (
            <div
              key={idx}
              className={`rounded-3 d-flex align-items-center justify-content-center fw-bold ${
                language === 'hi' ? 'font-hindi' : 'font-mono-typing'
              }`}
              style={{
                minWidth: 44,
                height: 48,
                padding: '0 8px',
                fontSize: '1.25rem',
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#cbd5e1',
              }}
            >
              {g}
            </div>
          ))}
        </div>

        <input
          ref={inputRef}
          type="text"
          className="tm-keylane-hidden-input"
          value={inputVal}
          onChange={handleChange}
          aria-label="Word builder typing input"
          autoFocus
        />
      </div>
    </GameShell>
  );
};

export default WordBuilderGame;
