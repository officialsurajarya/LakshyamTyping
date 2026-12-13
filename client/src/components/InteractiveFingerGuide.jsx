import React, { useEffect, useMemo, useState } from 'react';
import { Badge, Card, Row, Col } from 'react-bootstrap';

const FINGERS = {
  LP: { id: 'LP', label: 'Left Pinky', color: '#EAB308', textColor: '#1E293B', hand: 'left' },
  LR: { id: 'LR', label: 'Left Ring', color: '#EC4899', textColor: '#FFFFFF', hand: 'left' },
  LM: { id: 'LM', label: 'Left Middle', color: '#2563EB', textColor: '#FFFFFF', hand: 'left' },
  LI: { id: 'LI', label: 'Left Index', color: '#16A34A', textColor: '#FFFFFF', hand: 'left' },
  LT: { id: 'LT', label: 'Left Thumb', color: '#EF4444', textColor: '#FFFFFF', hand: 'left' },
  RT: { id: 'RT', label: 'Right Thumb', color: '#EF4444', textColor: '#FFFFFF', hand: 'right' },
  RI: { id: 'RI', label: 'Right Index', color: '#0EA5E9', textColor: '#FFFFFF', hand: 'right' },
  RM: { id: 'RM', label: 'Right Middle', color: '#F97316', textColor: '#FFFFFF', hand: 'right' },
  RR: { id: 'RR', label: 'Right Ring', color: '#8B5CF6', textColor: '#FFFFFF', hand: 'right' },
  RP: { id: 'RP', label: 'Right Pinky', color: '#14B8A6', textColor: '#FFFFFF', hand: 'right' },
};

const KEYBOARD_ROWS = [
  [
    { label: '`', key: '`', finger: 'LP' },
    { label: '1', key: '1', finger: 'LP' },
    { label: '2', key: '2', finger: 'LR' },
    { label: '3', key: '3', finger: 'LM' },
    { label: '4', key: '4', finger: 'LI' },
    { label: '5', key: '5', finger: 'LI' },
    { label: '6', key: '6', finger: 'RI' },
    { label: '7', key: '7', finger: 'RI' },
    { label: '8', key: '8', finger: 'RM' },
    { label: '9', key: '9', finger: 'RR' },
    { label: '0', key: '0', finger: 'RP' },
    { label: '-', key: '-', finger: 'RP' },
    { label: '=', key: '=', finger: 'RP' },
    { label: 'Backspace', key: 'Backspace', finger: 'RP', width: 82 },
  ],
  [
    { label: 'Tab', key: 'Tab', finger: 'LP', width: 62 },
    { label: 'Q', key: 'q', finger: 'LP' },
    { label: 'W', key: 'w', finger: 'LR' },
    { label: 'E', key: 'e', finger: 'LM' },
    { label: 'R', key: 'r', finger: 'LI' },
    { label: 'T', key: 't', finger: 'LI' },
    { label: 'Y', key: 'y', finger: 'RI' },
    { label: 'U', key: 'u', finger: 'RI' },
    { label: 'I', key: 'i', finger: 'RM' },
    { label: 'O', key: 'o', finger: 'RR' },
    { label: 'P', key: 'p', finger: 'RP' },
    { label: '[', key: '[', finger: 'RP' },
    { label: ']', key: ']', finger: 'RP' },
    { label: '\\', key: '\\', finger: 'RP', width: 54 },
  ],
  [
    { label: 'Caps', key: 'CapsLock', finger: 'LP', width: 72 },
    { label: 'A', key: 'a', finger: 'LP' },
    { label: 'S', key: 's', finger: 'LR' },
    { label: 'D', key: 'd', finger: 'LM' },
    { label: 'F', key: 'f', finger: 'LI', bump: true },
    { label: 'G', key: 'g', finger: 'LI' },
    { label: 'H', key: 'h', finger: 'RI' },
    { label: 'J', key: 'j', finger: 'RI', bump: true },
    { label: 'K', key: 'k', finger: 'RM' },
    { label: 'L', key: 'l', finger: 'RR' },
    { label: ';', key: ';', finger: 'RP' },
    { label: "'", key: "'", finger: 'RP' },
    { label: 'Enter', key: 'Enter', finger: 'RP', width: 82 },
  ],
  [
    { label: 'Shift', key: 'ShiftLeft', finger: 'LP', width: 92 },
    { label: 'Z', key: 'z', finger: 'LP' },
    { label: 'X', key: 'x', finger: 'LR' },
    { label: 'C', key: 'c', finger: 'LM' },
    { label: 'V', key: 'v', finger: 'LI' },
    { label: 'B', key: 'b', finger: 'LI' },
    { label: 'N', key: 'n', finger: 'RI' },
    { label: 'M', key: 'm', finger: 'RI' },
    { label: ',', key: ',', finger: 'RM' },
    { label: '.', key: '.', finger: 'RR' },
    { label: '/', key: '/', finger: 'RP' },
    { label: 'Shift', key: 'ShiftRight', finger: 'RP', width: 92 },
  ],
  [
    { label: 'Ctrl', key: 'Control', finger: 'LP', width: 58 },
    { label: 'Alt', key: 'Alt', finger: 'LT', width: 54 },
    { label: 'Space', key: ' ', finger: 'RT', width: 260 },
    { label: 'Alt', key: 'AltGraph', finger: 'RT', width: 54 },
    { label: 'Ctrl', key: 'ControlRight', finger: 'RP', width: 58 },
  ],
];

const FINGER_KEY_MAP = KEYBOARD_ROWS.flat().reduce((acc, item) => {
  acc[item.key.toLowerCase()] = item.finger;
  return acc;
}, {});

const LEFT_TIPS = [
  { id: 'LP', cx: 28, cy: 76, rx: 12, ry: 28, path: 'M 20 120 L 20 76 Q 28 52 36 76 L 38 118' },
  { id: 'LR', cx: 58, cy: 48, rx: 12, ry: 34, path: 'M 46 112 L 48 48 Q 58 24 68 48 L 66 112' },
  { id: 'LM', cx: 90, cy: 36, rx: 13, ry: 38, path: 'M 76 110 L 78 36 Q 90 12 102 36 L 100 110' },
  { id: 'LI', cx: 122, cy: 52, rx: 13, ry: 34, path: 'M 108 114 L 110 52 Q 122 28 134 52 L 130 124' },
  { id: 'LT', cx: 162, cy: 136, rx: 14, ry: 24, path: 'M 134 156 Q 158 148 168 132 Q 174 122 158 118 Q 142 122 130 138' },
];

const RIGHT_TIPS = [
  { id: 'RT', cx: 38, cy: 136, rx: 14, ry: 24, path: 'M 66 156 Q 42 148 32 132 Q 26 122 42 118 Q 58 122 70 138' },
  { id: 'RI', cx: 78, cy: 52, rx: 13, ry: 34, path: 'M 70 124 L 66 52 Q 78 28 90 52 L 92 114' },
  { id: 'RM', cx: 110, cy: 36, rx: 13, ry: 38, path: 'M 100 110 L 98 36 Q 110 12 122 36 L 124 110' },
  { id: 'RR', cx: 142, cy: 48, rx: 12, ry: 34, path: 'M 134 112 L 132 48 Q 142 24 152 48 L 154 112' },
  { id: 'RP', cx: 172, cy: 76, rx: 12, ry: 28, path: 'M 162 118 L 164 76 Q 172 52 180 76 L 180 120' },
];

const HandSvg = ({ side, tips, activeFinger, onSelectFinger }) => (
  <svg
    viewBox="0 0 200 205"
    style={{ width: '100%', maxWidth: 190, height: 'auto', userSelect: 'none' }}
    aria-label={`${side} hand finger placement diagram`}
  >
    {/* Palm */}
    <path
      d={
        side === 'left'
          ? 'M 20 120 Q 18 178 44 192 L 122 192 Q 142 178 136 138 L 130 114 L 20 118 Z'
          : 'M 180 120 Q 182 178 156 192 L 78 192 Q 58 178 64 138 L 70 114 L 180 118 Z'
      }
      fill="var(--tm-surface)"
      stroke="var(--tm-border)"
      strokeWidth="3"
    />

    {tips.map((t) => {
      const f = FINGERS[t.id];
      const isActive = activeFinger === t.id;
      const dimmed = activeFinger && !isActive;
      return (
        <g
          key={t.id}
          onMouseEnter={() => onSelectFinger(t.id)}
          onClick={() => onSelectFinger(t.id)}
          style={{ cursor: 'pointer', opacity: dimmed ? 0.38 : 1, transition: 'opacity 0.15s ease' }}
        >
          <path
            d={t.path}
            fill={isActive ? f.color : 'var(--tm-surface)'}
            fillOpacity={isActive ? 0.22 : 1}
            stroke={isActive ? f.color : 'var(--tm-border)'}
            strokeWidth={isActive ? '3.5' : '2.8'}
          />
          <circle
            cx={t.cx}
            cy={t.cy}
            r={isActive ? 15 : 12}
            fill={f.color}
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <text
            x={t.cx}
            y={t.cy + 4}
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill={f.textColor}
          >
            {t.id}
          </text>
        </g>
      );
    })}
  </svg>
);

const InteractiveFingerGuide = ({ targetKeys = [], fingerGuidance = [] }) => {
  const normalizedTargets = useMemo(
    () => new Set((targetKeys || []).map((k) => String(k).toLowerCase())),
    [targetKeys]
  );

  const initialFinger = useMemo(() => {
    const firstKey = (targetKeys || [])[0];
    if (firstKey && FINGER_KEY_MAP[String(firstKey).toLowerCase()]) {
      return FINGER_KEY_MAP[String(firstKey).toLowerCase()];
    }
    return 'LI';
  }, [targetKeys]);

  const [activeKey, setActiveKey] = useState((targetKeys || [])[0] || 'f');
  const [activeFinger, setActiveFinger] = useState(initialFinger);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Enter') return;
      const k = e.key === ' ' ? ' ' : e.key.toLowerCase();
      const mapped = FINGER_KEY_MAP[k];
      if (mapped) {
        setActiveKey(k);
        setActiveFinger(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const guidanceByFingerLabel = useMemo(() => {
    const map = {};
    (fingerGuidance || []).forEach((fg) => {
      map[String(fg.finger || '').toLowerCase()] = fg;
    });
    return map;
  }, [fingerGuidance]);

  const currentFingerMeta = FINGERS[activeFinger] || FINGERS.LI;
  const matchedGuidance =
    guidanceByFingerLabel[currentFingerMeta.label.toLowerCase()] || null;

  return (
    <div>
      {/* Live Active Finger & Key Banner */}
      <Card
        className="p-3 mb-3 border-2"
        style={{
          borderColor: currentFingerMeta.color,
          backgroundColor: 'var(--tm-surface-alt)',
        }}
      >
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2">
            <span
              className="rounded-pill px-3 py-1 fw-bold small"
              style={{
                backgroundColor: currentFingerMeta.color,
                color: currentFingerMeta.textColor,
              }}
            >
              {currentFingerMeta.label}
            </span>
            {activeKey && (
              <Badge bg="dark" className="font-mono-typing px-2 py-1">
                Key: {activeKey === ' ' ? 'Space' : activeKey.toUpperCase()}
              </Badge>
            )}
            <span className="small fw-medium">
              {matchedGuidance
                ? matchedGuidance.tip
                : `Use your ${currentFingerMeta.label} to strike highlighted keys and return to home row.`}
            </span>
          </div>
          <small className="text-muted">
            Hover, click any key/finger, or press a physical key to test!
          </small>
        </div>
      </Card>

      {/* Color-Coded Interactive Keyboard Chart */}
      <div
        className="p-3 rounded-4 border mb-3 overflow-auto"
        style={{ backgroundColor: 'var(--tm-surface-alt)' }}
      >
        <div className="d-flex flex-column align-items-center gap-1" style={{ minWidth: 660 }}>
          {KEYBOARD_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="d-flex gap-1 justify-content-center">
              {row.map((item) => {
                const f = FINGERS[item.finger];
                const isKeyActive = activeKey && item.key.toLowerCase() === activeKey.toLowerCase();
                const isFingerActive = activeFinger === item.finger;
                const isLessonTarget = normalizedTargets.has(item.key.toLowerCase());
                const dimmed = activeFinger && !isFingerActive;

                return (
                  <button
                    key={item.key + item.label}
                    type="button"
                    onMouseEnter={() => {
                      setActiveKey(item.key);
                      setActiveFinger(item.finger);
                    }}
                    onClick={() => {
                      setActiveKey(item.key);
                      setActiveFinger(item.finger);
                    }}
                    className="btn p-0 d-flex flex-column align-items-center justify-content-center fw-bold"
                    style={{
                      width: item.width || 42,
                      height: 40,
                      fontSize: (item.width || 42) > 50 ? '0.72rem' : '0.84rem',
                      backgroundColor: isKeyActive ? f.color : `${f.color}26`,
                      color: isKeyActive ? f.textColor : 'var(--tm-text)',
                      border: isKeyActive
                        ? `2px solid #0b1f4d`
                        : isLessonTarget
                        ? `2px solid ${f.color}`
                        : `1.5px solid ${f.color}88`,
                      borderRadius: 8,
                      opacity: dimmed ? 0.32 : 1,
                      transform: isKeyActive ? 'translateY(-2px) scale(1.06)' : 'none',
                      boxShadow: isKeyActive ? `0 4px 12px ${f.color}66` : '0 2px 0 rgba(15,23,42,0.08)',
                      transition: 'all 0.12s ease',
                    }}
                  >
                    <span>{item.label}</span>
                    {item.bump && (
                      <span
                        style={{
                          width: 10,
                          height: 2,
                          borderRadius: 2,
                          backgroundColor: isKeyActive ? f.textColor : f.color,
                          marginTop: 1,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Dual-Hand Graphic + Finger Legend */}
      <Row className="g-3 align-items-center">
        <Col md={4} className="text-center">
          <div className="small fw-semibold text-muted mb-1">Left Hand</div>
          <HandSvg
            side="left"
            tips={LEFT_TIPS}
            activeFinger={activeFinger}
            onSelectFinger={(id) => {
              setActiveFinger(id);
              setActiveKey('');
            }}
          />
        </Col>
        <Col md={4}>
          <div className="d-flex flex-wrap justify-content-center gap-1">
            {Object.values(FINGERS).map((f) => {
              const selected = activeFinger === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setActiveFinger(f.id);
                    setActiveKey('');
                  }}
                  className="btn btn-sm d-flex align-items-center gap-1"
                  style={{
                    backgroundColor: selected ? f.color : 'var(--tm-surface)',
                    color: selected ? f.textColor : 'var(--tm-text)',
                    border: `1.5px solid ${f.color}`,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  <span
                    className="rounded-circle d-inline-block"
                    style={{
                      width: 9,
                      height: 9,
                      backgroundColor: selected ? f.textColor : f.color,
                    }}
                  />
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        </Col>
        <Col md={4} className="text-center">
          <div className="small fw-semibold text-muted mb-1">Right Hand</div>
          <HandSvg
            side="right"
            tips={RIGHT_TIPS}
            activeFinger={activeFinger}
            onSelectFinger={(id) => {
              setActiveFinger(id);
              setActiveKey('');
            }}
          />
        </Col>
      </Row>
    </div>
  );
};

export default InteractiveFingerGuide;
