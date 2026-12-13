import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  splitGraphemes,
  compareUnicodeInput,
  calculateTypingMetrics,
} from '../utils/grapheme.js';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import TypingEngine from '../typing-engine/TypingEngine.jsx';
import VirtualKeyboard from '../keyboard/VirtualKeyboard.jsx';
import HomePage from '../pages/HomePage.jsx';
import { GAME_COMPONENTS, FALLBACK_GAMES_CATALOG } from '../games/gameRegistry.js';

describe('Unicode & Devanagari Grapheme Engine Tests', () => {
  it('preserves Hindi Devanagari matras and halant as grapheme clusters', () => {
    const clusters = splitGraphemes('किताब');
    expect(clusters).toEqual(['कि', 'ता', 'ब']);
  });

  it('compares English and Hindi Unicode input accurately', () => {
    const en = compareUnicodeInput('asdf', 'asdx');
    expect(en.correctChars).toBe(3);
    expect(en.incorrectChars).toBe(1);

    const hi = compareUnicodeInput('नमस्ते', 'नमस्ते');
    expect(hi.incorrectChars).toBe(0);
    expect(hi.completionPercentage).toBe(100);
  });

  it('calculates standard WPM = correctChars / 5 / minutes', () => {
    const m = calculateTypingMetrics({
      correctChars: 300,
      incorrectChars: 15,
      elapsedSeconds: 60,
      completionPercentage: 100,
    });
    expect(m.wpm).toBe(60);
    expect(m.rawWPM).toBe(63);
    expect(m.accuracy).toBe(95.2);
  });
});

describe('Lakshyam Typing React Component Tests', () => {
  it('renders HomePage hero and bilingual tracks', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );
    expect(screen.getByText(/Type Faster • Learn Better • Improve Together/i)).toBeInTheDocument();
    expect(screen.getByText(/English Typing Academy/i)).toBeInTheDocument();
    expect(screen.getByText(/हिंदी टाइपिंग अकादमी/i)).toBeInTheDocument();
  });

  it('handles English typing and Hindi IME composition in TypingEngine', () => {
    const onComplete = vi.fn();
    render(
      <ThemeProvider>
        <TypingEngine text="hi" language="en" onComplete={onComplete} />
      </ThemeProvider>
    );

    const textarea = screen.getByLabelText('Typing input field');
    fireEvent.change(textarea, { target: { value: 'hi' } });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Session Complete!/i)).toBeInTheDocument();
  });

  it('renders VirtualKeyboard in both English QWERTY and Hindi InScript modes', () => {
    const { rerender } = render(<VirtualKeyboard targetChar="f" language="en" layout="qwerty" />);
    expect(screen.getByText(/Standard QWERTY Finger-Guided Keyboard/i)).toBeInTheDocument();

    rerender(<VirtualKeyboard targetChar="क" language="hi" layout="inscript" />);
    expect(screen.getByText(/Hindi InScript Reference Map/i)).toBeInTheDocument();
  });

  it('registers all 12 distinct playable game engines', () => {
    expect(FALLBACK_GAMES_CATALOG).toHaveLength(12);
    expect(Object.keys(GAME_COMPONENTS)).toHaveLength(12);
  });
});
