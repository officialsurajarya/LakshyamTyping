import React, { useEffect, useState } from 'react';
import { Badge } from 'react-bootstrap';
import { QWERTY_ROWS, FINGER_LEGEND } from './keyboardLayouts.js';

const VirtualKeyboard = ({
  targetChar = '',
  layout = 'qwerty',
  language = 'en',
  showFingerLegend = true,
  compact = false,
}) => {
  const [pressedKey, setPressedKey] = useState(null);

  useEffect(() => {
    const handleDown = (e) => setPressedKey(e.key === ' ' ? ' ' : e.key.toLowerCase());
    const handleUp = () => setPressedKey(null);
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, []);

  const isHindiInscript = language === 'hi' || layout === 'inscript';
  const normalizedTarget = targetChar ? String(targetChar).normalize('NFC') : '';
  const firstChar = Array.from(normalizedTarget)[0] || '';

  // Determine if Shift is needed for current target
  const needsShift = (() => {
    if (!firstChar) return false;
    for (const row of QWERTY_ROWS) {
      for (const item of row) {
        if (isHindiInscript && item.hiShift === firstChar) return true;
        if (!isHindiInscript && item.shift === firstChar && item.key !== firstChar) return true;
      }
    }
    return false;
  })();

  const isTargetKey = (item) => {
    if (!firstChar) return false;
    if (item.key === ' ' && firstChar === ' ') return true;
    if (needsShift && (item.key === 'ShiftLeft' || item.key === 'ShiftRight')) return true;
    if (isHindiInscript) {
      return item.hi === firstChar || item.hiShift === firstChar;
    }
    return item.key === firstChar || item.shift === firstChar;
  };

  return (
    <div className={`tm-keyboard ${compact ? 'p-2' : ''}`} aria-label="Interactive Virtual Keyboard">
      <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
        <div className="small text-muted fw-semibold">
          {isHindiInscript
            ? 'Hindi InScript Reference Map (Physical Key → Devanagari)'
            : 'Standard QWERTY Finger-Guided Keyboard'}
        </div>
        {targetChar && (
          <Badge bg="primary" className="px-2 py-1">
            Next: {targetChar === ' ' ? 'SPACE' : targetChar}
            {needsShift ? ' (+ Shift)' : ''}
          </Badge>
        )}
      </div>

      <div className="overflow-auto">
        {QWERTY_ROWS.map((row, rowIdx) => (
          <div className="tm-kb-row" key={rowIdx}>
            {row.map((item) => {
              const target = isTargetKey(item);
              const pressed =
                pressedKey !== null &&
                (pressedKey === item.key.toLowerCase() || (item.key === ' ' && pressedKey === ' '));

              const classes = [
                'tm-kb-key',
                item.width || '',
                item.home ? 'home-row' : '',
                item.finger && item.finger !== 'thumb' ? `finger-${item.finger}` : '',
                target ? 'target' : '',
                pressed ? 'pressed' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div className={classes} key={item.key} title={item.label || item.key}>
                  {isHindiInscript && item.hi ? (
                    <>
                      <span className="font-hindi" style={{ fontSize: '0.92rem', lineHeight: 1 }}>
                        {needsShift && item.hiShift ? item.hiShift : item.hi}
                      </span>
                      <span style={{ fontSize: '0.62rem', opacity: 0.72 }}>
                        {item.key.toUpperCase()}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>{item.label || (needsShift && item.shift ? item.shift : item.key.toUpperCase())}</span>
                      {item.bump && (
                        <span style={{ width: 10, height: 2, background: 'currentColor', borderRadius: 2 }} />
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {showFingerLegend && !compact && (
        <div className="d-flex flex-wrap justify-content-center gap-2 mt-2 pt-2 border-top">
          {FINGER_LEGEND.map((f) => (
            <span key={f.code} className="d-inline-flex align-items-center gap-1 small text-muted">
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  backgroundColor: f.color,
                  display: 'inline-block',
                }}
              />
              {f.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default VirtualKeyboard;
