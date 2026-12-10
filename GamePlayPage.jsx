import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Alert, Button } from 'react-bootstrap';
import { GAME_COMPONENTS, FALLBACK_GAMES_CATALOG } from '../games/gameRegistry.js';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { saveGuestGameResult } from '../utils/guestStorage.js';

const GamePlayPage = () => {
  const { slug } = useParams();
  const { isAuthenticated, updateUserState } = useAuth();
  const { showToast } = useTheme();
  const [gameMeta, setGameMeta] = useState(
    () => FALLBACK_GAMES_CATALOG.find((g) => g.slug === slug) || null
  );

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const { data } = await api.get(`/games/${slug}`);
        if (data.game) setGameMeta(data.game);
      } catch {
        // fallback already loaded
      }
    };
    loadMeta();
  }, [slug]);

  const GameComponent = GAME_COMPONENTS[slug];

  if (!GameComponent || !gameMeta) {
    return (
      <Alert variant="warning">
        Game not found. <Button as={Link} to="/games" size="sm" variant="primary" className="ms-2">Back to Game Zone</Button>
      </Alert>
    );
  }

  const handleGameEnd = async (payload) => {
    if (isAuthenticated) {
      try {
        const { data } = await api.post('/games/results', payload);
        if (data.user) updateUserState(data.user);
        showToast(`Score saved! +${data.xpEarned} XP earned.`, 'success');
      } catch {
        showToast('Game score recorded locally.', 'warning');
      }
    } else {
      saveGuestGameResult(payload);
      showToast('Guest game score saved locally! Register to join leaderboards.', 'info');
    }
  };

  return <GameComponent gameMeta={gameMeta} onGameEnd={handleGameEnd} />;
};

export default GamePlayPage;
