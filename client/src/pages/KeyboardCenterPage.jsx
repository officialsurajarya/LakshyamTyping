import React, { useState } from 'react';
import { Card, Row, Col, ButtonGroup, Button, Alert, Form } from 'react-bootstrap';
import VirtualKeyboard from '../keyboard/VirtualKeyboard.jsx';

const KeyboardCenterPage = () => {
  const [layout, setLayout] = useState('qwerty');
  const [sampleChar, setSampleChar] = useState('f');

  const isHindi = layout === 'inscript' || layout === 'phonetic';

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">Interactive Keyboard Learning Center</h2>
          <p className="text-muted small mb-0">
            Explore finger assignments, Shift combinations, and Hindi Devanagari layout mappings.
          </p>
        </div>

        <ButtonGroup>
          <Button
            variant={layout === 'qwerty' ? 'primary' : 'outline-primary'}
            onClick={() => {
              setLayout('qwerty');
              setSampleChar('f');
            }}
          >
            English QWERTY
          </Button>
          <Button
            variant={layout === 'inscript' ? 'primary' : 'outline-primary'}
            onClick={() => {
              setLayout('inscript');
              setSampleChar('क');
            }}
          >
            Hindi InScript
          </Button>
          <Button
            variant={layout === 'phonetic' ? 'primary' : 'outline-primary'}
            onClick={() => {
              setLayout('phonetic');
              setSampleChar('अ');
            }}
          >
            Hindi Phonetic / IME Guide
          </Button>
        </ButtonGroup>
      </div>

      <Card className="p-4 mb-4">
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <Form.Group className="d-flex align-items-center gap-2 mb-0">
            <Form.Label className="small fw-semibold mb-0">Highlight Target Character:</Form.Label>
            <Form.Control
              size="sm"
              style={{ width: 90 }}
              value={sampleChar}
              onChange={(e) => setSampleChar(e.target.value.slice(-1))}
              className="text-center font-hindi"
            />
          </Form.Group>
          <span className="small text-muted">
            Press any physical key on your keyboard to see real-time key animation!
          </span>
        </div>

        <VirtualKeyboard
          targetChar={sampleChar}
          layout={layout === 'qwerty' ? 'qwerty' : 'inscript'}
          language={isHindi ? 'hi' : 'en'}
        />
      </Card>

      <Row className="g-3">
        <Col lg={6}>
          <Card className="p-4 h-100">
            <h5 className="mb-2">How to Enable Hindi Typing in Your Operating System</h5>
            <Alert variant="info" className="small">
              Lakshyam Typing uses native browser Unicode &amp; IME composition events rather than
              simulating a partial OS IME. Enabling your system Hindi keyboard gives you accurate,
              consistent Devanagari input everywhere.
            </Alert>
            <ul className="small mb-0 ps-3">
              <li className="mb-2">
                <strong>Windows 10 / 11:</strong> Settings → Time &amp; Language → Language &amp;
                Region → Add <em>Hindi</em> → Add <strong>Hindi Traditional (InScript)</strong> or{' '}
                <strong>Hindi Phonetic</strong>. Switch anytime with <code>Win + Space</code>.
              </li>
              <li className="mb-2">
                <strong>macOS:</strong> System Settings → Keyboard → Input Sources → Edit → Add{' '}
                <strong>Devanagari - QWERTY</strong> or <strong>Hindi - Transliteration</strong>.
                Switch with <code>Control + Space</code>.
              </li>
              <li>
                <strong>Linux (Ubuntu/GNOME):</strong> Settings → Keyboard → Input Sources → Add{' '}
                <strong>Hindi (Bolnagri / InScript)</strong>. Switch with <code>Super + Space</code>.
              </li>
            </ul>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="p-4 h-100">
            <h5 className="mb-2">InScript vs. Phonetic (Transliteration)</h5>
            <p className="small text-muted">
              Understanding the difference helps you pick the best Hindi typing method for your
              goals:
            </p>
            <ul className="small mb-0 ps-3">
              <li className="mb-2">
                <strong>InScript (Standard Indian Script):</strong> Official Government of India
                layout used in SSC, court, and state typing exams. Left hand types vowels &amp;
                matras; right hand types consonants. One physical key maps directly to a Devanagari
                character.
              </li>
              <li>
                <strong>Phonetic / IME (Transliteration):</strong> Type Romanized Hindi (e.g.,{' '}
                <code>namaste</code> → <span className="font-hindi">नमस्ते</span>). Multiple
                keystrokes compose one Unicode word via IME composition events.
              </li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default KeyboardCenterPage;
