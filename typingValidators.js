import { body } from 'express-validator';

export const typingResultValidator = [
  body('language').optional().isIn(['en', 'hi']).withMessage('Language must be en or hi.'),
  body('mode')
    .optional()
    .isIn(['lesson', 'practice', 'test', 'ai_drill', 'custom'])
    .withMessage('Invalid typing mode.'),
  body('correctChars').isInt({ min: 0 }).withMessage('correctChars must be a non-negative integer.'),
  body('incorrectChars')
    .isInt({ min: 0 })
    .withMessage('incorrectChars must be a non-negative integer.'),
  body('durationSeconds')
    .isFloat({ min: 1, max: 7200 })
    .withMessage('durationSeconds must be between 1 and 7200.'),
];

export const gameResultValidator = [
  body('gameSlug').trim().notEmpty().withMessage('gameSlug is required.'),
  body('score').isNumeric().withMessage('score must be numeric.'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Difficulty must be easy, medium, or hard.'),
];
