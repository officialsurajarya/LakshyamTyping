import HomeRowChallengeGame from './HomeRowChallengeGame.jsx';
import FallingLettersGame from './FallingLettersGame.jsx';
import WordBuilderGame from './WordBuilderGame.jsx';
import KeyboardDefenderGame from './KeyboardDefenderGame.jsx';
import TypeRacerGame from './TypeRacerGame.jsx';
import BubbleTypingGame from './BubbleTypingGame.jsx';
import SentenceSprintGame from './SentenceSprintGame.jsx';
import SurvivalTypingGame from './SurvivalTypingGame.jsx';
import NumberNinjaGame from './NumberNinjaGame.jsx';
import AccuracyMasterGame from './AccuracyMasterGame.jsx';
import WordMatchGame from './WordMatchGame.jsx';
import RhythmKeysGame from './RhythmKeysGame.jsx';

export const GAME_COMPONENTS = {
  'home-row-challenge': HomeRowChallengeGame,
  'falling-letters': FallingLettersGame,
  'word-builder': WordBuilderGame,
  'keyboard-defender': KeyboardDefenderGame,
  'type-racer': TypeRacerGame,
  'bubble-typing': BubbleTypingGame,
  'sentence-sprint': SentenceSprintGame,
  'survival-typing': SurvivalTypingGame,
  'number-ninja': NumberNinjaGame,
  'accuracy-master': AccuracyMasterGame,
  'word-match': WordMatchGame,
  'rhythm-keys': RhythmKeysGame,
};

export const FALLBACK_GAMES_CATALOG = [
  { slug: 'home-row-challenge', number: 1, name: 'Home Row Challenge', shortDescription: 'Master home-row keys in fast-paced combo waves.', lessonLevel: 1, category: 'fundamentals', accentColor: '#2563EB', instructions: ['Type the highlighted home-row key.', 'Build up to 5x combo multipliers.'] },
  { slug: 'falling-letters', number: 2, name: 'Falling Letters', shortDescription: 'Canvas arcade—blast falling letters before they hit the floor.', lessonLevel: 3, category: 'arcade', accentColor: '#7C3AED', instructions: ['Type matching keys to blast falling letter orbs.', 'Protect your 5 lives!'] },
  { slug: 'word-builder', number: 3, name: 'Word Builder', shortDescription: 'Snap words together letter-by-letter for bonus time streaks.', lessonLevel: 2, category: 'fundamentals', accentColor: '#16A34A', instructions: ['Complete each displayed word.', 'Every 5-word streak adds +4s!'] },
  { slug: 'keyboard-defender', number: 4, name: 'Keyboard Defender', shortDescription: 'Defend your energy shield against incoming enemy word drones.', lessonLevel: 4, category: 'arcade', accentColor: '#DC2626', instructions: ['Type incoming drone words to destroy them.', 'Keep your shield integrity above 0%.'] },
  { slug: 'type-racer', number: 5, name: 'Type Racer', shortDescription: 'Race head-to-head on a live track against a configurable AI rival.', lessonLevel: 8, category: 'speed', accentColor: '#F59E0B', instructions: ['Out-type the AI bot across the passage.', 'Choose Easy, Medium, or Hard bot WPM.'] },
  { slug: 'bubble-typing', number: 6, name: 'Bubble Typing', shortDescription: 'Pop rising colorful word bubbles before they escape.', lessonLevel: 5, category: 'arcade', accentColor: '#0EA5E9', instructions: ['Type any rising bubble word to pop it.', 'Keep missed bubbles low.'] },
  { slug: 'sentence-sprint', number: 7, name: 'Sentence Sprint', shortDescription: 'Complete sentences against the clock for bonus seconds.', lessonLevel: 6, category: 'speed', accentColor: '#8B5CF6', instructions: ['Type full sentences cleanly.', 'Each finished sentence adds bonus seconds.'] },
  { slug: 'survival-typing', number: 8, name: 'Survival Typing', shortDescription: 'Endless escalating waves with draining word fuses and 3 hearts.', lessonLevel: 9, category: 'survival', accentColor: '#EF4444', instructions: ['Clear each word before its fuse burns out.', 'Difficulty ramps every 5 words.'] },
  { slug: 'number-ninja', number: 9, name: 'Number Ninja', shortDescription: 'Slice numeric sequences, prices, and symbol expressions.', lessonLevel: 7, category: 'numbers', accentColor: '#14B8A6', instructions: ['Type numbers and symbols accurately.', 'Build combos on the number row.'] },
  { slug: 'accuracy-master', number: 10, name: 'Accuracy Master', shortDescription: 'Precision-first challenge where every keystroke counts.', lessonLevel: 10, category: 'accuracy', accentColor: '#16A34A', instructions: ['Maintain 98-100% accuracy.', 'Any typo resets your precision streak.'] },
  { slug: 'word-match', number: 11, name: 'Word Match Blitz', shortDescription: 'Spot and type the highlighted golden target word card.', lessonLevel: 2, category: 'fundamentals', accentColor: '#1D4ED8', instructions: ['Type the highlighted golden target word.', 'Every 5 streak adds +3s bonus time!'] },
  { slug: 'rhythm-keys', number: 12, name: 'Rhythm Keys', shortDescription: 'Strike glowing key tiles in sequence to build 6x combos.', lessonLevel: 5, category: 'arcade', accentColor: '#EC4899', instructions: ['Type each highlighted key in order.', 'Build up to 6x combo multipliers.'] },
];
