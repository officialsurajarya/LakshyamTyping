import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => localStorage.getItem('tm_theme') || 'dark');
  const [typingLanguage, setTypingLanguageState] = useState(
    () => localStorage.getItem('tm_lang') || 'en'
  );
  const [keyboardLayout, setKeyboardLayoutState] = useState(
    () => localStorage.getItem('tm_kb_layout') || 'qwerty'
  );
  const [soundEnabled, setSoundEnabledState] = useState(
    () => localStorage.getItem('tm_sound') !== 'false'
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute(
      'data-bs-theme',
      theme === 'dark' || theme === 'midnight' ? 'dark' : 'light'
    );
    localStorage.setItem('tm_theme', theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme) => setThemeState(nextTheme), []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTypingLanguage = useCallback((lang) => {
    const safe = lang === 'hi' ? 'hi' : 'en';
    setTypingLanguageState(safe);
    localStorage.setItem('tm_lang', safe);
    if (safe === 'hi' && localStorage.getItem('tm_kb_layout') === 'qwerty') {
      setKeyboardLayoutState('inscript');
    } else if (safe === 'en') {
      setKeyboardLayoutState('qwerty');
    }
  }, []);

  const setKeyboardLayout = useCallback((layout) => {
    setKeyboardLayoutState(layout);
    localStorage.setItem('tm_kb_layout', layout);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      localStorage.setItem('tm_sound', String(next));
      return next;
    });
  }, []);

  const showToast = useCallback((message, variant = 'primary') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        typingLanguage,
        setTypingLanguage,
        keyboardLayout,
        setKeyboardLayout,
        soundEnabled,
        toggleSound,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
