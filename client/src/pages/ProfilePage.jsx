import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import api from '../services/api.js';

const ProfilePage = () => {
  const { user, isAuthenticated, updateUserState } = useAuth();
  const {
    theme,
    setTheme,
    typingLanguage,
    setTypingLanguage,
    keyboardLayout,
    setKeyboardLayout,
    soundEnabled,
    toggleSound,
    showToast,
  } = useTheme();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [dailyGoal, setDailyGoal] = useState(user?.preferences?.dailyGoalMinutes || 15);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const unlockedThemes = user?.unlockedThemes || ['light', 'dark'];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', {
        displayName,
        bio,
        preferences: {
          theme,
          typingLanguage,
          keyboardLayout,
          soundEnabled,
          dailyGoalMinutes: Number(dailyGoal) || 15,
        },
      });
      if (data.user) updateUserState(data.user);
      showToast('Profile and settings saved!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/change-password', { currentPassword, newPassword });
      showToast(data.message, 'success');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not change password.', 'danger');
    }
  };

  return (
    <div>
      <h2 className="mb-1">Profile &amp; Settings</h2>
      <p className="text-muted small mb-4">
        Customize your appearance, typing language, keyboard layout, and account security.
      </p>

      <Row className="g-4">
        <Col lg={6}>
          <Card className="p-4 h-100">
            <h5 className="mb-3">Display &amp; Typing Preferences</h5>
            <Form onSubmit={handleSaveProfile}>
              {isAuthenticated && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Display Name</Form.Label>
                    <Form.Control
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold">Bio</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Share your typing goals..."
                    />
                  </Form.Group>
                </>
              )}

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Theme (Unlock more via Achievements)</Form.Label>
                <div className="d-flex flex-wrap gap-2">
                  {['light', 'dark', 'ocean', 'forest', 'midnight'].map((t) => {
                    const unlocked = unlockedThemes.includes(t);
                    return (
                      <Button
                        key={t}
                        size="sm"
                        variant={theme === t ? 'primary' : 'outline-secondary'}
                        disabled={!unlocked}
                        onClick={() => setTheme(t)}
                        className="text-capitalize"
                      >
                        {t} {!unlocked && '🔒'}
                      </Button>
                    );
                  })}
                </div>
              </Form.Group>

              <Row className="g-2 mb-3">
                <Col sm={6}>
                  <Form.Label className="small fw-semibold">Default Typing Language</Form.Label>
                  <Form.Select
                    value={typingLanguage}
                    onChange={(e) => setTypingLanguage(e.target.value)}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </Form.Select>
                </Col>
                <Col sm={6}>
                  <Form.Label className="small fw-semibold">Keyboard Layout</Form.Label>
                  <Form.Select
                    value={keyboardLayout}
                    onChange={(e) => setKeyboardLayout(e.target.value)}
                  >
                    <option value="qwerty">QWERTY</option>
                    <option value="inscript">Hindi InScript</option>
                    <option value="phonetic">Hindi Phonetic / IME</option>
                  </Form.Select>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Daily Goal (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  min={5}
                  max={180}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                />
              </Form.Group>

              <Form.Check
                type="switch"
                label="Enable keystroke & game sound effects"
                checked={soundEnabled}
                onChange={toggleSound}
                className="mb-3"
              />

              {isAuthenticated ? (
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              ) : (
                <Button as={Link} to="/register" variant="primary">
                  Create Account to Sync Settings
                </Button>
              )}
            </Form>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="p-4 mb-4">
            <h5 className="mb-3">Account Summary</h5>
            {isAuthenticated ? (
              <div className="small">
                <div className="mb-2">
                  <strong>Username:</strong> @{user.username}{' '}
                  <Badge bg="secondary" className="ms-1 text-uppercase">{user.role}</Badge>
                </div>
                <div className="mb-2">
                  <strong>Email:</strong> {user.email}
                </div>
                <div className="mb-2">
                  <strong>Level &amp; XP:</strong> Level {user.stats?.level || 1} ({user.stats?.totalXP || 0} XP)
                </div>
                <div>
                  <strong>Best WPM / Avg Accuracy:</strong> {user.stats?.bestWPM || 0} WPM /{' '}
                  {user.stats?.averageAccuracy || 0}%
                </div>
              </div>
            ) : (
              <p className="small text-muted mb-0">
                You are currently browsing in Guest Mode. Sign in or create an account to save your
                profile permanently.
              </p>
            )}
          </Card>

          {isAuthenticated && (
            <Card className="p-4">
              <h5 className="mb-3">Change Password</h5>
              <Form onSubmit={handleChangePassword}>
                <Form.Group className="mb-2">
                  <Form.Label className="small fw-semibold">Current Password</Form.Label>
                  <Form.Control
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">New Password</Form.Label>
                  <Form.Control
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </Form.Group>
                <Button type="submit" variant="outline-primary" size="sm">
                  Update Password
                </Button>
              </Form>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default ProfilePage;
