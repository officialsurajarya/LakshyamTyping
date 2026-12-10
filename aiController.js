import {
  analyzeUserPerformance,
  generatePersonalizedExercise,
} from '../services/aiService.js';

export const analyzePerformance = async (req, res, next) => {
  try {
    const language = req.body.language === 'hi' ? 'hi' : 'en';
    const analysis = await analyzeUserPerformance(req.user._id, language);
    res.json({ success: true, analysis });
  } catch (err) {
    next(err);
  }
};

export const generateExercise = async (req, res, next) => {
  try {
    const { language = 'en', weakKeys = [] } = req.body;
    const exercise = await generatePersonalizedExercise(req.user._id, {
      language: language === 'hi' ? 'hi' : 'en',
      weakKeys,
    });
    res.json({ success: true, exercise });
  } catch (err) {
    next(err);
  }
};

export const getRecommendations = async (req, res, next) => {
  try {
    const language = req.query.language === 'hi' ? 'hi' : 'en';
    const analysis = await analyzeUserPerformance(req.user._id, language);
    res.json({
      success: true,
      recommendations: analysis.recommendations,
      adaptiveDifficulty: analysis.adaptiveDifficulty,
      weakKeys: analysis.weakKeys,
      weakZones: analysis.weakZones,
      summary: analysis.summary,
      provider: analysis.provider,
    });
  } catch (err) {
    next(err);
  }
};
