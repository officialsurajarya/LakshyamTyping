import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Form, Button, Alert, Tabs, Tab } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import api from '../services/api.js';

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(identifier, password);
      showToast('Welcome back to TypeMaster!', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
      setInfo(
        data.resetToken
          ? `${data.message} Dev Token: ${data.resetToken}`
          : data.message
      );
      if (data.resetToken) setResetToken(data.resetToken);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process password reset request.');
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      const { data } = await api.post('/auth/reset-password', { token: resetToken, newPassword });
      setInfo(data.message);
      setTab('login');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset password.');
    }
  };

  return (
    <div className="d-flex justify-content-center py-4">
      <Card className="p-4 w-100" style={{ maxWidth: 460 }}>
        <h3 className="mb-1">Sign In to TypeMaster</h3>
        <p className="text-muted small mb-3">
          Sync your bilingual progress, unlock achievements, and join global leaderboards.
        </p>

        {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}
        {info && <Alert variant="success" className="py-2 small">{info}</Alert>}

        <Tabs activeKey={tab} onSelect={(k) => setTab(k || 'login')} className="mb-3">
          <Tab eventKey="login" title="Sign In">
            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Email or Username</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or username"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Password</Form.Label>
                <Form.Control
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
              </Form.Group>
              <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </Form>
          </Tab>

          <Tab eventKey="forgot" title="Forgot / Reset">
            <Form onSubmit={handleForgot} className="mb-3">
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Account Email</Form.Label>
                <Form.Control
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </Form.Group>
              <Button type="submit" variant="outline-primary" size="sm" className="w-100">
                Request Reset Token
              </Button>
            </Form>
            <Form onSubmit={handleReset} className="pt-3 border-top">
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Reset Token</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste reset token"
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">New Password</Form.Label>
                <Form.Control
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
              </Form.Group>
              <Button type="submit" variant="success" size="sm" className="w-100">
                Reset Password
              </Button>
            </Form>
          </Tab>
        </Tabs>

        <div className="text-center small text-muted mt-3">
          New to TypeMaster? <Link to="/register">Create a free account</Link> or{' '}
          <Link to="/practice">continue as Guest</Link>.
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
