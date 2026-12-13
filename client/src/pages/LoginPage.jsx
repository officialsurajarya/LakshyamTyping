import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Form, Button, Alert, Tabs, Tab } from 'react-bootstrap';
import { Phone, Mail, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();

  const [tab, setTab] = useState('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(identifier, password);
      showToast('Welcome back to Lakshyam Typing!', 'success');
      navigate(data?.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.code === 'ECONNABORTED' || !err.response
          ? 'Server did not respond in time. Make sure the backend server is running.'
          : 'Login failed. Please check your credentials.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex justify-content-center py-4">
      <Card className="p-4 w-100" style={{ maxWidth: 460 }}>
        <h3 className="mb-1">Sign In to Lakshyam Typing</h3>
        <p className="text-muted small mb-3">
          Sync your bilingual progress, unlock achievements, and join global leaderboards.
        </p>

        {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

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
            <GoogleSignInButton
              onSuccess={(data) => navigate(data?.user?.role === 'admin' ? '/admin' : '/dashboard')}
              onError={(msg) => setError(msg)}
            />
          </Tab>

          <Tab eventKey="forgot" title="Forgot Password">
            <Card className="p-3 border bg-body-tertiary">
              <div className="d-flex align-items-center gap-2 mb-2">
                <UserCheck size={18} className="text-primary" />
                <h6 className="mb-0">Contact Admin for Password Reset</h6>
              </div>
              <p className="small text-muted mb-3">
                Forgot your password? Contact the Lakshyam Typing administrator with your registered username or email address to reset your password.
              </p>

              <div className="d-flex flex-column gap-2 small">
                <div className="p-2 rounded border bg-body d-flex align-items-center justify-content-between">
                  <span className="text-muted">Admin</span>
                  <strong>Suraj Arya</strong>
                </div>
                <div className="p-2 rounded border bg-body d-flex align-items-center justify-content-between">
                  <span className="text-muted d-flex align-items-center gap-1">
                    <Phone size={14} /> Phone
                  </span>
                  <a href="tel:8427714353" className="fw-semibold text-decoration-none">
                    8427714353
                  </a>
                </div>
                <div className="p-2 rounded border bg-body d-flex align-items-center justify-content-between">
                  <span className="text-muted d-flex align-items-center gap-1">
                    <Mail size={14} /> Email
                  </span>
                  <a
                    href="mailto:surajaryatech@gmail.com"
                    className="fw-semibold text-decoration-none"
                  >
                    surajaryatech@gmail.com
                  </a>
                </div>
              </div>

              <Button
                variant="outline-primary"
                size="sm"
                className="w-100 mt-3"
                onClick={() => setTab('login')}
              >
                Back to Sign In
              </Button>
            </Card>
          </Tab>
        </Tabs>

        <div className="text-center small text-muted mt-3">
          New to Lakshyam Typing? <Link to="/register">Create a free account</Link> or{' '}
          <Link to="/practice">continue as Guest</Link>.
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
