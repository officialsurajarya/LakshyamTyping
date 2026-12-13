import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Form, Spinner, Button } from 'react-bootstrap';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const AnalyticsPage = () => {
  const { isAuthenticated } = useAuth();
  const [days, setDays] = useState(30);
  const [language, setLanguage] = useState('all');
  const [mode, setMode] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams({ days: String(days), mode });
        if (language !== 'all') params.set('language', language);
        const res = await api.get(`/dashboard/analytics?${params.toString()}`);
        setData(res.data.analytics);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [isAuthenticated, days, language, mode]);

  if (!isAuthenticated) {
    return (
      <Card className="p-5 text-center">
        <h3>Performance Analytics</h3>
        <p className="text-muted mb-3">
          Sign in to explore WPM curves, accuracy history, daily practice minutes, and Hindi vs.
          English comparisons powered by Recharts.
        </p>
        <div>
          <Button as={Link} to="/login" variant="primary">Sign In</Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="mb-1">Performance Analytics</h2>
          <p className="text-muted small mb-0">
            Real-time visualizations generated from your verified MongoDB typing &amp; game records.
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Form.Select size="sm" style={{ width: 'auto' }} value={days} onChange={(e) => setDays(Number(e.target.value))}>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </Form.Select>
          <Form.Select size="sm" style={{ width: 'auto' }} value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="all">All Languages</option>
            <option value="en">English Only</option>
            <option value="hi">Hindi Only</option>
          </Form.Select>
          <Form.Select size="sm" style={{ width: 'auto' }} value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="all">All Modes</option>
            <option value="test">Speed Tests</option>
            <option value="practice">Practice</option>
            <option value="lesson">Lessons</option>
            <option value="ai_drill">AI Drills</option>
          </Form.Select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : !data || data.timeline.length === 0 ? (
        <Card className="p-5 text-center">
          <h5>No sessions recorded for this filter yet</h5>
          <p className="text-muted small mb-3">
            Complete a typing test or practice session to populate your WPM and accuracy charts.
          </p>
          <div>
            <Button as={Link} to="/test" variant="primary">Take a Speed Test</Button>
          </div>
        </Card>
      ) : (
        <Row className="g-3">
          <Col lg={6}>
            <Card className="p-3">
              <h6 className="mb-3">WPM Improvement Over Time</h6>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={data.timeline}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="wpm" name="Net WPM" stroke="#2563EB" strokeWidth={2.5} />
                    <Line type="monotone" dataKey="rawWPM" name="Raw WPM" stroke="#7C3AED" strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="p-3">
              <h6 className="mb-3">Accuracy Trend (%)</h6>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <AreaChart data={data.timeline}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#16A34A" fill="#16A34A" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="p-3">
              <h6 className="mb-3">Daily Practice Duration (Minutes)</h6>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={data.dailyDuration}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="minutes" name="Minutes" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="p-3">
              <h6 className="mb-3">Hindi vs. English Performance</h6>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                  <BarChart data={data.languageComparison}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                    <XAxis dataKey="language" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="avgWPM" name="Avg WPM" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="bestWPM" name="Best WPM" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="avgAccuracy" name="Avg Accuracy %" fill="#16A34A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default AnalyticsPage;
