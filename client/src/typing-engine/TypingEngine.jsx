import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Card, Row, Col, Button, Badge, ProgressBar, Alert } from 'react-bootstrap';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Keyboard as KeyboardIcon,
  Maximize2,
  Minimize2,
  CheckCircle2,
  Check,
  LayoutGrid,
  AlignLeft,
} from 'lucide-react';
import VirtualKeyboard from '../keyboard/VirtualKeyboard.jsx';
import { compareUnicodeInput, calculateTypingMetrics } from '../utils/grapheme.js';
import { soundFX } from '../utils/sound.js';
import { useTheme } from '../context/ThemeContext.jsx';

const TypingEngine = ({
  text = '',
  language = 'en',
  countdownSeconds = 0, // 0 = untimed/passage completion mode, >0 = countdown timer
  title = '',
  subtitle = '',
  onComplete,
  autoShowKeyboard = true,
  displayMode = 'passage',
  embeddedFullscreen = false,
  externalFullscreen = false,
  onExternalFullscreenToggle = null,
  onContinuePassage = null,
  nextLabel = null,
  onNext = null,
}) => {
  const { soundEnabled, toggleSound, keyboardLayout } = useTheme();
  const [typed, setTyped] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showKeyboard, setShowKeyboard] = useState(autoShowKeyboard);
  const [focusMode, setFocusMode] = useState(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const [viewMode, setViewMode] = useState(displayMode);
  const [wpmSamples, setWpmSamples] = useState([]);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [mistakeOnCurrent, setMistakeOnCurrent] = useState(false);
  const [mistakeIndices, setMistakeIndices] = useState({});

  const inputRef = useRef(null);
  const weakKeysRef = useRef({});
  const errorBigramsRef = useRef({});
  const completedRef = useRef(false);
  const prevLenRef = useRef(0);
  const committedTypedRef = useRef('');
  const lastActivityRef = useRef(Date.now());
  const accumulatedCorrectRef = useRef(0);
  const accumulatedMistakesRef = useRef(0);
  const continuingTimedRef = useRef(false);

  const latestCorrectRef = useRef(0);
  const latestTypedRef = useRef('');
  const finalizeSessionRef = useRef(null);

  const comparison = useMemo(() => compareUnicodeInput(text, typed), [text, typed]);
  latestCorrectRef.current = accumulatedCorrectRef.current + comparison.correctChars;
  latestTypedRef.current = typed;

  const metrics = useMemo(
    () =>
      calculateTypingMetrics({
        correctChars: accumulatedCorrectRef.current + comparison.correctChars,
        incorrectChars:
          accumulatedMistakesRef.current + Math.max(comparison.incorrectChars, mistakeCount),
        elapsedSeconds: Math.max(1, elapsedSeconds),
        wpmSamples,
        completionPercentage:
          countdownSeconds > 0
            ? Math.min(100, Math.round((elapsedSeconds / countdownSeconds) * 100))
            : comparison.completionPercentage,
      }),
    [comparison, elapsedSeconds, wpmSamples, mistakeCount, countdownSeconds]
  );

  const resetEngine = useCallback(() => {
    setTyped('');
    setIsComposing(false);
    setStarted(false);
    setPaused(false);
    setAutoPaused(false);
    setFinished(false);
    setElapsedSeconds(0);
    setWpmSamples([]);
    setMistakeCount(0);
    setMistakeOnCurrent(false);
    setMistakeIndices({});
    weakKeysRef.current = {};
    errorBigramsRef.current = {};
    completedRef.current = false;
    prevLenRef.current = 0;
    committedTypedRef.current = '';
    accumulatedCorrectRef.current = 0;
    accumulatedMistakesRef.current = 0;
    continuingTimedRef.current = false;
    lastActivityRef.current = Date.now();
    setTimeout(() => inputRef.current?.focus(), 30);
  }, []);

  useEffect(() => {
    setViewMode(displayMode);
  }, [displayMode]);

  useEffect(() => {
    const onFsChange = () => {
      setFocusMode(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const isFullscreenActive = embeddedFullscreen && onExternalFullscreenToggle
    ? externalFullscreen
    : focusMode;

  const toggleFullscreen = async () => {
    if (embeddedFullscreen && onExternalFullscreenToggle) {
      onExternalFullscreenToggle();
      return;
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen?.();
        setFocusMode(false);
      } else if (document.documentElement?.requestFullscreen) {
        await document.documentElement.requestFullscreen();
        setFocusMode(true);
      } else {
        setFocusMode((f) => !f);
      }
    } catch {
      setFocusMode((f) => !f);
    }
  };

  useEffect(() => {
    if (continuingTimedRef.current) {
      continuingTimedRef.current = false;
      return;
    }
    resetEngine();
  }, [text, countdownSeconds, resetEngine]);

  const keyRows = useMemo(() => {
    const groups = [];
    let current = [];
    comparison.statuses.forEach((item, idx) => {
      current.push({ ...item, idx });
      if (item.char === ' ' || item.char === '\n') {
        groups.push({
          items: current,
          startIdx: current[0].idx,
          endIdx: current[current.length - 1].idx,
        });
        current = [];
      }
    });
    if (current.length > 0) {
      groups.push({
        items: current,
        startIdx: current[0].idx,
        endIdx: current[current.length - 1].idx,
      });
    }

    const rows = [];
    let rowGroups = [];
    let rowTileCount = 0;
    const MAX_GROUPS_PER_ROW = 4;
    const MAX_TILES_PER_ROW = 32;

    groups.forEach((group) => {
      const groupLen = group.items.length;
      if (
        rowGroups.length > 0 &&
        (rowGroups.length >= MAX_GROUPS_PER_ROW || rowTileCount + groupLen > MAX_TILES_PER_ROW)
      ) {
        rows.push({
          groups: rowGroups,
          startIdx: rowGroups[0].startIdx,
          endIdx: rowGroups[rowGroups.length - 1].endIdx,
        });
        rowGroups = [];
        rowTileCount = 0;
      }
      rowGroups.push(group);
      rowTileCount += groupLen;
    });

    if (rowGroups.length > 0) {
      rows.push({
        groups: rowGroups,
        startIdx: rowGroups[0].startIdx,
        endIdx: rowGroups[rowGroups.length - 1].endIdx,
      });
    }

    return rows;
  }, [comparison.statuses]);

  const cursorIdx = comparison.typedGraphemes.length;
  const activeRowIndex = useMemo(() => {
    if (keyRows.length === 0) return 0;
    const cursor = Math.min(cursorIdx, Math.max(0, comparison.statuses.length - 1));
    const found = keyRows.findIndex((r) => cursor >= r.startIdx && cursor <= r.endIdx);
    return found === -1 ? keyRows.length - 1 : found;
  }, [keyRows, cursorIdx, comparison.statuses.length]);

  const activeRow = keyRows[activeRowIndex] || null;
  const lastKeyIncorrect =
    mistakeOnCurrent ||
    (cursorIdx > 0 && comparison.statuses[cursorIdx - 1]?.status === 'incorrect');

  const finalizeSession = useCallback(
    (finalTyped = typed, finalElapsed = elapsedSeconds, finalMistakes = mistakeCount) => {
      if (completedRef.current) return;
      completedRef.current = true;
      setFinished(true);
      soundFX.complete(soundEnabled);

      const finalComp = compareUnicodeInput(text, finalTyped);
      const finalMetrics = calculateTypingMetrics({
        correctChars: accumulatedCorrectRef.current + finalComp.correctChars,
        incorrectChars:
          accumulatedMistakesRef.current + Math.max(finalComp.incorrectChars, finalMistakes),
        elapsedSeconds: Math.max(1, finalElapsed),
        wpmSamples,
        completionPercentage:
          countdownSeconds > 0 ? 100 : finalComp.completionPercentage,
      });

      const weakKeys = Object.values(weakKeysRef.current)
        .filter((w) => w.errors > 0)
        .sort((a, b) => b.errors - a.errors)
        .slice(0, 15);

      const errorBigrams = Object.entries(errorBigramsRef.current)
        .map(([bigram, count]) => ({ bigram, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      if (onComplete) {
        onComplete({
          ...finalMetrics,
          language,
          weakKeys,
          errorBigrams,
        });
      }
    },
    [typed, elapsedSeconds, mistakeCount, countdownSeconds, viewMode, text, wpmSamples, soundEnabled, onComplete, language]
  );

  finalizeSessionRef.current = finalizeSession;

  // Auto-pause after 3 seconds of no key presses
  useEffect(() => {
    if (!started || paused || finished) return undefined;
    lastActivityRef.current = Date.now();
    const idleTimer = setInterval(() => {
      if (Date.now() - lastActivityRef.current >= 3000) {
        setAutoPaused(true);
        setPaused(true);
      }
    }, 300);
    return () => clearInterval(idleTimer);
  }, [started, paused, finished]);

  // Allow pressing any key to resume from auto-pause
  useEffect(() => {
    if (!paused || !autoPaused || finished) return undefined;
    const handleResumeKey = (e) => {
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape', 'Tab'].includes(e.key)) {
        return;
      }
      lastActivityRef.current = Date.now();
      setAutoPaused(false);
      setPaused(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    };
    window.addEventListener('keydown', handleResumeKey);
    return () => window.removeEventListener('keydown', handleResumeKey);
  }, [paused, autoPaused, finished]);

  // Allow pressing Enter on the completion screen to advance to the next exercise
  useEffect(() => {
    if (!finished || !onNext) return undefined;
    const handleCompleteEnter = (e) => {
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
      const tag = e.target?.tagName;
      if (tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault();
      onNext();
    };
    window.addEventListener('keydown', handleCompleteEnter);
    return () => window.removeEventListener('keydown', handleCompleteEnter);
  }, [finished, onNext]);

  // Timer tick (depends only on session run state so typing never resets the 1s interval)
  useEffect(() => {
    if (!started || paused || finished) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next % 3 === 0) {
          const liveWpm = Math.round((latestCorrectRef.current / 5 / (next / 60)) * 10) / 10;
          setWpmSamples((samples) => [...samples.slice(-30), liveWpm]);
        }
        if (countdownSeconds > 0 && next >= countdownSeconds) {
          clearInterval(timer);
          setTimeout(() => finalizeSessionRef.current?.(latestTypedRef.current, next), 0);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, paused, finished, countdownSeconds]);

  const processCommittedText = (nextVal) => {
    if (finished || paused) return;
    if (!started && nextVal.length > 0) {
      setStarted(true);
    }

    const nextComp = compareUnicodeInput(text, nextVal);
    const nextLen = nextComp.typedGraphemes.length;

    if (nextLen === prevLenRef.current + 1) {
      const idx = prevLenRef.current;
      const expected = nextComp.targetGraphemes[idx];
      const actual = nextComp.typedGraphemes[idx];

      if (expected && actual !== expected) {
        if (!mistakeOnCurrent) {
          setMistakeOnCurrent(true);
          setMistakeCount((c) => c + 1);
          setMistakeIndices((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
          const wk = weakKeysRef.current[expected] || { key: expected, errors: 0, attempts: 0 };
          wk.attempts += 1;
          wk.errors += 1;
          weakKeysRef.current[expected] = wk;
          if (idx > 0 && nextComp.targetGraphemes[idx - 1]) {
            const bg = `${nextComp.targetGraphemes[idx - 1]}${expected}`;
            errorBigramsRef.current[bg] = (errorBigramsRef.current[bg] || 0) + 1;
          }
        }
        soundFX.keyError(soundEnabled);
        setTyped(committedTypedRef.current);
        return;
      }

      setMistakeOnCurrent(false);
      if (expected) {
        const wk = weakKeysRef.current[expected] || { key: expected, errors: 0, attempts: 0 };
        wk.attempts += 1;
        weakKeysRef.current[expected] = wk;
      }
      soundFX.keyHit(soundEnabled);
      committedTypedRef.current = nextVal;
      prevLenRef.current = nextLen;
      setTyped(nextVal);

      if (nextLen >= nextComp.targetGraphemes.length && nextComp.targetGraphemes.length > 0) {
        if (countdownSeconds > 0) {
          accumulatedCorrectRef.current += nextComp.correctChars;
          accumulatedMistakesRef.current += mistakeCount;
          continuingTimedRef.current = Boolean(onContinuePassage);
          setTyped('');
          committedTypedRef.current = '';
          prevLenRef.current = 0;
          setMistakeCount(0);
          setMistakeOnCurrent(false);
          setMistakeIndices({});
          if (onContinuePassage) onContinuePassage();
        } else {
          finalizeSession(nextVal, Math.max(1, elapsedSeconds), mistakeCount);
        }
      }
      return;
    }

    if (nextLen > prevLenRef.current) {
      const idx = nextLen - 1;
      const expected = nextComp.targetGraphemes[idx];
      const actual = nextComp.typedGraphemes[idx];
      if (expected) {
        const wk = weakKeysRef.current[expected] || { key: expected, errors: 0, attempts: 0 };
        wk.attempts += 1;
        if (actual !== expected) {
          wk.errors += 1;
          soundFX.keyError(soundEnabled);
          if (idx > 0 && nextComp.targetGraphemes[idx - 1]) {
            const bg = `${nextComp.targetGraphemes[idx - 1]}${expected}`;
            errorBigramsRef.current[bg] = (errorBigramsRef.current[bg] || 0) + 1;
          }
        } else {
          soundFX.keyHit(soundEnabled);
        }
        weakKeysRef.current[expected] = wk;
      }
    } else {
      setMistakeOnCurrent(false);
    }
    committedTypedRef.current = nextVal;
    prevLenRef.current = nextLen;
    setTyped(nextVal);

    if (nextLen >= nextComp.targetGraphemes.length && nextComp.targetGraphemes.length > 0) {
      if (countdownSeconds > 0) {
        accumulatedCorrectRef.current += nextComp.correctChars;
        accumulatedMistakesRef.current += Math.max(nextComp.incorrectChars, mistakeCount);
        continuingTimedRef.current = Boolean(onContinuePassage);
        setTyped('');
        committedTypedRef.current = '';
        prevLenRef.current = 0;
        setMistakeCount(0);
        setMistakeOnCurrent(false);
        setMistakeIndices({});
        if (onContinuePassage) onContinuePassage();
      } else {
        finalizeSession(nextVal, Math.max(1, elapsedSeconds), mistakeCount);
      }
    }
  };

  const handleChange = (e) => {
    lastActivityRef.current = Date.now();
    const val = e.target.value;
    if (isComposing) {
      setTyped(val);
      return;
    }
    processCommittedText(val);
  };

  const handleCompositionStart = () => {
    lastActivityRef.current = Date.now();
    setIsComposing(true);
  };

  const handleCompositionEnd = (e) => {
    lastActivityRef.current = Date.now();
    setIsComposing(false);
    processCommittedText(e.target.value);
  };

  const currentChar =
    comparison.targetGraphemes[comparison.typedGraphemes.length] || '';
  const remainingSeconds =
    countdownSeconds > 0 ? Math.max(0, countdownSeconds - elapsedSeconds) : elapsedSeconds;

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      style={
        focusMode && !embeddedFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 1090,
              backgroundColor: 'var(--tm-bg)',
              overflowY: 'auto',
              padding: '20px 28px',
            }
          : undefined
      }
    >
      {(title || subtitle) && !focusMode && (
        <div className="mb-3">
          {title && <h5 className={`mb-1 ${language === 'hi' ? 'font-hindi' : ''}`}>{title}</h5>}
          {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
        </div>
      )}

      {language === 'hi' && !focusMode && (
        <Alert variant="info" className="py-2 px-3 small mb-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
          <span>
            <strong>Hindi Input Tip:</strong> Enable your OS Hindi keyboard (InScript or Phonetic/IME — Windows: <code>Win + Space</code>, macOS: <code>Ctrl + Space</code>). IME composition is natively supported.
          </span>
          <Badge bg="primary">Unicode Devanagari</Badge>
        </Alert>
      )}

      {/* Live Metrics Bar */}
      <Row className="g-2 mb-3">
        <Col xs={6} md={2}>
          <Card className="p-2 text-center">
            <div className="small text-muted">WPM</div>
            <div className="h4 mb-0 text-primary fw-bold" data-testid="live-wpm">
              {metrics.wpm}
            </div>
          </Card>
        </Col>
        <Col xs={6} md={2}>
          <Card className="p-2 text-center">
            <div className="small text-muted">Accuracy</div>
            <div className="h4 mb-0 text-success fw-bold" data-testid="live-accuracy">
              {metrics.accuracy}%
            </div>
          </Card>
        </Col>
        <Col xs={4} md={2}>
          <Card className="p-2 text-center">
            <div className="small text-muted">Errors</div>
            <div className="h4 mb-0 text-danger fw-bold">{metrics.incorrectChars}</div>
          </Card>
        </Col>
        <Col xs={4} md={2}>
          <Card className="p-2 text-center">
            <div className="small text-muted">Raw / Net</div>
            <div className="fw-bold mt-1">
              {metrics.rawWPM} / {metrics.netWPM}
            </div>
          </Card>
        </Col>
        <Col xs={4} md={2}>
          <Card className="p-2 text-center">
            <div className="small text-muted">{countdownSeconds > 0 ? 'Remaining' : 'Elapsed'}</div>
            <div className="h4 mb-0 fw-bold">{formatTime(remainingSeconds)}</div>
          </Card>
        </Col>
        <Col xs={12} md={2} className="d-flex align-items-center justify-content-end gap-1 flex-wrap">
          <Button
            size="sm"
            variant="outline-secondary"
            onClick={() => {
              setAutoPaused(false);
              lastActivityRef.current = Date.now();
              setPaused((p) => !p);
              if (paused) setTimeout(() => inputRef.current?.focus(), 20);
            }}
            disabled={!started || finished}
            title={paused ? 'Resume' : 'Pause'}
          >
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </Button>
          <Button size="sm" variant="outline-primary" onClick={resetEngine} title="Restart">
            <RotateCcw size={16} />
          </Button>
          <Button
            size="sm"
            variant={showKeyboard ? 'primary' : 'outline-secondary'}
            onClick={() => setShowKeyboard((s) => !s)}
            title="Toggle Virtual Keyboard"
          >
            <KeyboardIcon size={16} />
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            onClick={toggleSound}
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'keycaps' ? 'primary' : 'outline-secondary'}
            onClick={() => setViewMode((m) => (m === 'keycaps' ? 'passage' : 'keycaps'))}
            title={viewMode === 'keycaps' ? 'Switch to Passage View' : 'Switch to Key Tiles View'}
          >
            {viewMode === 'keycaps' ? <AlignLeft size={16} /> : <LayoutGrid size={16} />}
          </Button>
          <Button
            size="sm"
            variant={isFullscreenActive ? 'primary' : 'outline-secondary'}
            onClick={toggleFullscreen}
            title={isFullscreenActive ? 'Exit Full Screen' : 'Full Screen'}
          >
            {isFullscreenActive ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
        </Col>
      </Row>

      <ProgressBar
        now={
          countdownSeconds > 0
            ? Math.min(100, Math.round((elapsedSeconds / countdownSeconds) * 100))
            : comparison.completionPercentage
        }
        variant="primary"
        className="mb-3"
        style={{ height: 8, borderRadius: 999 }}
      />

      {/* Interactive Text Display + Hidden/Accessible Input */}
      {!finished ? (
        <>
          {viewMode === 'keycaps' ? (
            <div
              className={`tm-keylane-stage mb-3 ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'} ${
                started && !paused ? 'active' : ''
              } ${lastKeyIncorrect ? 'has-error' : ''}`}
              onClick={() => inputRef.current?.focus()}
              role="region"
              aria-label="Target typing passage"
            >
              <div className="tm-keylane-meta">
                <span>
                  Set {activeRowIndex + 1} of {Math.max(1, keyRows.length)}
                </span>
                <span className="tm-keylane-prompt">
                  {paused
                    ? autoPaused
                      ? 'AUTO-PAUSED (3s IDLE) — PRESS ANY KEY OR RESUME'
                      : 'PAUSED'
                    : mistakeOnCurrent
                    ? `WRONG KEY — PRESS "${currentChar === ' ' ? 'SPACE' : currentChar}"`
                    : 'START TYPING — COMPLETE ROW TO ADVANCE'}
                </span>
              </div>

              <div className="tm-keylane-track" key={activeRowIndex}>
                {(activeRow?.groups || []).map((group, gIdx) => (
                  <div key={gIdx} className="tm-keylane-group">
                    {group.items.map((item) => {
                      const isSpace = item.char === ' ';
                      const isEnter = item.char === '\n';
                      const effectiveStatus =
                        item.status === 'correct' && mistakeIndices[item.idx] ? 'incorrect' : item.status;
                      const tileClass = [
                        'tm-keylane-tile',
                        isSpace ? 'tm-keylane-space' : '',
                        isEnter ? 'tm-keylane-enter' : '',
                        `tm-keylane-${effectiveStatus}`,
                        item.status === 'current' && mistakeOnCurrent ? 'tm-keylane-current-error' : '',
                      ]
                        .filter(Boolean)
                        .join(' ');
                      return (
                        <span key={item.idx} className={tileClass}>
                          {isSpace ? 'Space' : isEnter ? 'Enter ↵' : item.char}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>

              <textarea
                ref={inputRef}
                rows={1}
                className="tm-keylane-hidden-input"
                value={typed}
                onKeyDown={() => {
                  lastActivityRef.current = Date.now();
                }}
                onChange={handleChange}
                onCompositionStart={handleCompositionStart}
                onCompositionUpdate={() => setIsComposing(true)}
                onCompositionEnd={handleCompositionEnd}
                disabled={paused || finished}
                aria-label="Typing input field"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
            </div>
          ) : (
            <>
              <div
                className={`tm-typing-box mb-3 ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'} ${
                  started && !paused ? 'active' : ''
                }`}
                onClick={() => inputRef.current?.focus()}
                role="region"
                aria-label="Target typing passage"
              >
                {comparison.statuses.map((item, idx) => {
                  const effectiveStatus =
                    item.status === 'correct' && mistakeIndices[idx] ? 'incorrect' : item.status;
                  const cls = [
                    `tm-char-${effectiveStatus}`,
                    item.status === 'current' && mistakeOnCurrent ? 'tm-char-current-error' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <span key={idx} className={cls}>
                      {item.char}
                    </span>
                  );
                })}
              </div>

              <div className="mb-3">
                <textarea
                  ref={inputRef}
                  rows={2}
                  className={`form-control ${language === 'hi' ? 'font-hindi' : 'font-mono-typing'}`}
                  value={typed}
                  onKeyDown={() => {
                    lastActivityRef.current = Date.now();
                  }}
                  onChange={handleChange}
                  onCompositionStart={handleCompositionStart}
                  onCompositionUpdate={() => setIsComposing(true)}
                  onCompositionEnd={handleCompositionEnd}
                  disabled={paused || finished}
                  placeholder={
                    paused
                      ? autoPaused
                        ? 'Auto-paused after 3s idle — press any key or click Resume...'
                        : 'Paused — click Resume to continue...'
                      : language === 'hi'
                      ? 'यहाँ टाइप करना शुरू करें...'
                      : 'Click here and start typing the text above...'
                  }
                  aria-label="Typing input field"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />
              </div>
            </>
          )}

          {showKeyboard && (
            <VirtualKeyboard
              targetChar={currentChar}
              layout={language === 'hi' ? 'inscript' : keyboardLayout}
              language={language}
            />
          )}
        </>
      ) : (
        <Card className="p-4 border-success">
          <div className="d-flex align-items-center gap-2 text-success mb-3">
            <CheckCircle2 size={28} />
            <h4 className="mb-0">Session Complete!</h4>
          </div>
          <Row className="g-3 mb-4">
            <Col xs={6} md={3}>
              <div className="p-3 rounded-3 bg-primary bg-opacity-10 text-center">
                <div className="small text-muted">Standard WPM</div>
                <div className="h2 fw-bold text-primary mb-0">{metrics.wpm}</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-3 rounded-3 bg-success bg-opacity-10 text-center">
                <div className="small text-muted">Accuracy</div>
                <div className="h2 fw-bold text-success mb-0">{metrics.accuracy}%</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-3 rounded-3 bg-warning bg-opacity-10 text-center">
                <div className="small text-muted">Consistency</div>
                <div className="h2 fw-bold text-warning mb-0">{metrics.consistency}%</div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="p-3 rounded-3 bg-secondary bg-opacity-10 text-center">
                <div className="small text-muted">Correct / Errors</div>
                <div className="h4 fw-bold mb-0 mt-1">
                  {metrics.correctChars} / <span className="text-danger">{metrics.incorrectChars}</span>
                </div>
              </div>
            </Col>
          </Row>
          <div className="d-flex gap-2 flex-wrap">
            <Button variant="primary" onClick={resetEngine}>
              <RotateCcw size={16} className="me-1" /> Try Again
            </Button>
            {onNext && (
              <Button variant="success" onClick={onNext}>
                {nextLabel || 'Next Exercise'}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default TypingEngine;
