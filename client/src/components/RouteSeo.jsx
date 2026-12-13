import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://lakshyamtyping.vercel.app';

const ROUTE_META = {
  '/': {
    title: 'Lakshyam Typing — Type Faster • Learn Better • Improve Together',
    description:
      'Master English & Hindi (Devanagari) touch typing with a 12-level Typing Academy, 12 interactive typing games, live WPM speed tests, AI Smart Tutor, and verified certificates.',
  },
  '/academy': {
    title: 'Typing Academy (12 Levels) — Lakshyam Typing',
    description:
      'Step-by-step bilingual English & Hindi touch typing academy with finger placement guides, 20-set drills, and mini-games.',
  },
  '/practice': {
    title: 'Typing Practice & Speed Test — Lakshyam Typing',
    description:
      'Practice English and Hindi typing across Easy, Medium, and Hard paragraphs with live WPM, accuracy, and timed speed tests.',
  },
  '/test': {
    title: 'Timed Typing Speed Test (WPM) — Lakshyam Typing',
    description:
      'Measure your net WPM and accuracy in 1-minute, 3-minute, or 5-minute English and Hindi typing speed tests.',
  },
  '/games': {
    title: 'Typing Games Zone (12 Arcade Games) — Lakshyam Typing',
    description:
      'Play 12 interactive typing games including Falling Letters, Word Builder, Keyboard Defender, Home Row Challenge, and Type Racer.',
  },
  '/ai-tutor': {
    title: 'AI Smart Typing Tutor — Lakshyam Typing',
    description:
      'Get personalized weak-key drills and adaptive typing recommendations powered by the Lakshyam Typing AI Smart Tutor.',
  },
  '/leaderboard': {
    title: 'Global Typing Leaderboard — Lakshyam Typing',
    description:
      'See top typists ranked by WPM, accuracy, and XP on Lakshyam Typing.',
  },
  '/certificates': {
    title: 'Verified Typing Certificates — Lakshyam Typing',
    description:
      'Earn and download verified PDF typing certificates for completing Lakshyam Typing speed and accuracy milestones.',
  },
  '/keyboard-center': {
    title: 'Interactive Keyboard Center — Lakshyam Typing',
    description:
      'Explore English QWERTY and Hindi InScript finger placement maps and test every key live.',
  },
  '/analytics': {
    title: 'Typing Analytics & Progress — Lakshyam Typing',
    description:
      'Track your WPM trends, accuracy history, and weak keys with detailed visual analytics.',
  },
  '/dashboard': {
    title: 'Student Dashboard — Lakshyam Typing',
    description:
      'View your daily typing progress, XP, streaks, and recommended lessons.',
  },
  '/login': {
    title: 'Sign In — Lakshyam Typing',
    description: 'Sign in to Lakshyam Typing to save your progress, leaderboard rank, and certificates.',
    robots: 'noindex, nofollow',
  },
  '/register': {
    title: 'Create Account — Lakshyam Typing',
    description: 'Create a free Lakshyam Typing account and start mastering touch typing.',
    robots: 'noindex, nofollow',
  },
  '/admin': {
    title: 'Admin Panel — Lakshyam Typing',
    description: 'Lakshyam Typing administration console.',
    robots: 'noindex, nofollow',
  },
};

const upsertMeta = (attrName, attrValue, content) => {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const RouteSeo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    let meta = ROUTE_META[pathname];
    if (!meta && pathname.startsWith('/academy/')) {
      meta = ROUTE_META['/academy'];
    } else if (!meta && pathname.startsWith('/games/')) {
      meta = ROUTE_META['/games'];
    } else if (!meta) {
      meta = ROUTE_META['/'];
    }

    const canonicalUrl = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots || 'index, follow');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertCanonical(canonicalUrl);
  }, [pathname]);

  return null;
};

export default RouteSeo;
