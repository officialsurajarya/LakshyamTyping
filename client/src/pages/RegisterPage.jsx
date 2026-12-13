import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { getGuestSummary } from '../utils/guestStorage.js';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useTheme();
  const navigate = useNavigate();
  const guestSummary = getGuestSummary();

  const [form, setForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    preferredLanguage: 'en',
  });
  const [importGuest, setImportGuest] = useState(guestSummary.hasEligibleImport);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await register(form, importGuest);
      showToast(
        res.importedCount > 0
          ? `Account created & ${res.importedCount} guest session(s) imported!`
          : 'Welcome to Lakshyam Typing!',
        'success'
      );
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex justify-content-center py-4">
      <Card className="p-4 w-100" style={{ maxWidth: 480 }}>
        <h3 className="mb-1">Create Your Lakshyam Typing Account</h3>
        <p className="text-muted small mb-3">
          Save your lessons, earn verified certificates, and unlock AI-powered weak-key coaching.
        </p>

        {error && <Alert variant="danger" className="py-2 small">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Display Name</Form.Label>
            <Form.Control
              required
              minLength={2}
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              placeholder="e.g. Priya Sharma"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Username</Form.Label>
            <Form.Control
              required
              minLength={3}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="e.g. priya_types"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Email Address</Form.Label>
            <Form.Control
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Password</Form.Label>
            <Form.Control
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="small fw-semibold">Preferred Typing Language</Form.Label>
            <Form.Select
              value={form.preferredLanguage}
              onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
            >
              <option value="en">English (QWERTY)</option>
              <option value="hi">Hindi (हिन्दी - Devanagari)</option>
            </Form.Select>
          </Form.Group>

          {guestSummary.hasEligibleImport && (
            <Form.Check
              type="checkbox"
              className="mb-3 small"
              checked={importGuest}
              onChange={(e) => setImportGuest(e.target.checked)}
              label={`Import my ${guestSummary.totalTests} local guest practice session(s) safely`}
            />
          )}

          <Button type="submit" variant="primary" className="w-100" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Free Account'}
          </Button>
        </Form>

        <GoogleSignInButton
          importGuest={importGuest}
          onSuccess={(data) => navigate(data?.user?.role === 'admin' ? '/admin' : '/dashboard')}
          onError={(msg) => setError(msg)}
        />

        <div className="text-center small text-muted mt-3">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </Card>
    </div>
  );
};

export default RegisterPage;
