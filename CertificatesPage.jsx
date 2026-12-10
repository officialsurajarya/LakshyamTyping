import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { Award, Download, CheckCircle2, Lock } from 'lucide-react';
import api, { getCertificatePdfUrl } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const CertificatesPage = () => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useTheme();
  const [certs, setCerts] = useState([]);
  const [eligibility, setEligibility] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState('');

  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/certificates');
      setCerts(data.certificates || []);
      setEligibility(data.eligibility || []);
    } catch {
      setCerts([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  const handleGenerate = async (type) => {
    setGenerating(type);
    try {
      const { data } = await api.post('/certificates/generate', { type });
      showToast(data.message, 'success');
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not issue certificate.', 'warning');
    } finally {
      setGenerating('');
    }
  };

  if (!isAuthenticated) {
    return (
      <Card className="p-5 text-center">
        <Award size={44} className="text-warning mx-auto mb-3" />
        <h3>Verified Certificate Center</h3>
        <p className="text-muted mb-3">
          Sign in to earn tamper-resistant downloadable PDF certificates verified against your
          actual Typing Academy completions and speed milestones.
        </p>
        <div>
          <Button as={Link} to="/login" variant="primary">Sign In</Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      <h2 className="mb-1">
        <Award size={28} className="text-warning me-2" />
        Certificate Center
      </h2>
      <p className="text-muted small mb-4">
        Certificates are issued exclusively from server-verified lesson completions and typing tests.
      </p>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          <h5 className="mb-3">Available Certifications</h5>
          <Row className="g-3 mb-4">
            {eligibility.map((item) => (
              <Col md={6} key={item.type}>
                <Card className={`p-4 h-100 ${item.eligible ? 'border-success' : ''}`}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <Badge bg={item.eligible ? 'success' : 'secondary'}>
                      {item.eligible ? 'Eligible' : 'In Progress'}
                    </Badge>
                    <span className="small text-muted">{item.progress}</span>
                  </div>
                  <h5 className="mb-1">{item.title}</h5>
                  <p className="small text-muted mb-3">{item.requirement}</p>
                  <div className="mt-auto">
                    {item.issued ? (
                      <Badge bg="primary" className="px-3 py-2">
                        <CheckCircle2 size={14} className="me-1" /> Issued — Download Below
                      </Badge>
                    ) : item.eligible ? (
                      <Button
                        variant="success"
                        size="sm"
                        disabled={generating === item.type}
                        onClick={() => handleGenerate(item.type)}
                      >
                        {generating === item.type ? 'Generating...' : 'Issue Verified Certificate'}
                      </Button>
                    ) : (
                      <span className="small text-muted">
                        <Lock size={14} className="me-1" /> Complete requirements to unlock
                      </span>
                    )}
                  </div>
                </Card>
              </Col>
            ))}
          </Row>

          <h5 className="mb-3">My Issued Certificates</h5>
          {certs.length === 0 ? (
            <Card className="p-4 text-muted small">
              No certificates issued yet. Achieve 40+ WPM with 92%+ accuracy or complete all 10
              levels in English or Hindi to claim your first certificate!
            </Card>
          ) : (
            <Row className="g-3">
              {certs.map((c) => (
                <Col md={6} key={c._id}>
                  <Card className="p-4 border-primary">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <Badge bg="primary">{c.certificateId}</Badge>
                      <span className="small text-muted">
                        {new Date(c.issuedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h5 className="mb-1">{c.title}</h5>
                    <p className="small text-muted mb-3">
                      Awarded to <strong>{c.recipientName}</strong> • Verified:{' '}
                      <strong>{c.verifiedWPM} WPM</strong> at{' '}
                      <strong>{c.verifiedAccuracy}% accuracy</strong>
                    </p>
                    <div className="d-flex gap-2">
                      <Button
                        as="a"
                        href={getCertificatePdfUrl(c.certificateId)}
                        target="_blank"
                        rel="noreferrer"
                        variant="primary"
                        size="sm"
                      >
                        <Download size={15} className="me-1" /> Download PDF Certificate
                      </Button>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </>
      )}
    </div>
  );
};

export default CertificatesPage;
