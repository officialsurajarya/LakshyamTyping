import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { ShieldCheck, ShieldAlert, Search, QrCode } from 'lucide-react';
import api from '../services/api.js';
import InteractiveCertificate from '../components/InteractiveCertificate.jsx';

const VerifyCertificatePage = () => {
  const { certificateId } = useParams();
  const navigate = useNavigate();

  const [queryId, setQueryId] = useState(certificateId || '');
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(Boolean(certificateId));
  const [error, setError] = useState('');

  const verify = useCallback(async (idToVerify) => {
    const trimmed = (idToVerify || '').trim();
    if (!trimmed) {
      setCert(null);
      setError('');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/certificates/${encodeURIComponent(trimmed)}`);
      if (data?.success && data?.certificate) {
        setCert(data.certificate);
      } else {
        setCert(null);
        setError('Certificate not found or invalid.');
      }
    } catch (err) {
      setCert(null);
      setError(
        err.response?.status === 404
          ? `No verified certificate found with ID "${trimmed}".`
          : 'Unable to reach verification server right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setQueryId(certificateId || '');
    verify(certificateId);
  }, [certificateId, verify]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = queryId.trim();
    if (!trimmed) return;
    navigate(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="py-2">
      <Card className="p-4 mb-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <QrCode size={24} className="text-primary" />
          <h3 className="mb-0">Certificate QR &amp; ID Verification</h3>
        </div>
        <p className="text-muted small mb-3">
          Enter a Lakshyam Typing Certificate ID (e.g. <code>TM-2026-A1B2C3</code>) or scan the QR code on a
          certificate to verify its authenticity.
        </p>

        <Form onSubmit={handleSubmit} className="d-flex gap-2 flex-wrap">
          <Form.Control
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Enter Certificate ID (e.g. TM-2026-XXXXXX)"
            style={{ maxWidth: 360 }}
          />
          <Button type="submit" variant="primary">
            <Search size={15} className="me-1" /> Verify Certificate
          </Button>
        </Form>
      </Card>

      {loading && (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      )}

      {!loading && error && (
        <Alert variant="danger" className="d-flex align-items-center gap-2">
          <ShieldAlert size={20} />
          <span>{error}</span>
        </Alert>
      )}

      {!loading && cert && (
        <div>
          <Alert variant="success" className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-4">
            <div className="d-flex align-items-center gap-2">
              <ShieldCheck size={22} />
              <div>
                <strong>Authentic Certificate Verified</strong>
                <div className="small">
                  Issued to <strong>{cert.recipientName}</strong> on{' '}
                  {new Date(cert.issuedAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            <Badge bg="success">ID: {cert.certificateId}</Badge>
          </Alert>

          <InteractiveCertificate certificate={cert} showOpenVerify={false} />
        </div>
      )}
    </div>
  );
};

export default VerifyCertificatePage;
