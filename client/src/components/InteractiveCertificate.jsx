import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Badge } from 'react-bootstrap';
import { Download, Copy, ExternalLink, Printer, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { getCertificatePdfUrl } from '../services/api.js';
import { useTheme } from '../context/ThemeContext.jsx';

const InteractiveCertificate = ({ certificate, showOpenVerify = true }) => {
  const { showToast } = useTheme();
  const [qrDataUrl, setQrDataUrl] = useState('');

  const verifyPath = `/verify/${encodeURIComponent(certificate.certificateId)}`;
  const publicOrigin =
    typeof window !== 'undefined' &&
    window.location.protocol !== 'file:' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
      ? window.location.origin
      : import.meta.env.VITE_PUBLIC_URL || 'https://lakshyamtyping.vercel.app';
  const verifyUrl = `${publicOrigin.replace(/\/$/, '')}${verifyPath}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(verifyUrl, {
      width: 180,
      margin: 1,
      color: { dark: '#0B1F4D', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [verifyUrl]);

  const trackLabel =
    certificate.language === 'hi'
      ? 'Hindi (Devanagari)'
      : certificate.language === 'bilingual'
      ? 'English & Hindi'
      : 'English';

  const issuedStr = new Date(certificate.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      showToast('Verification link copied!', 'success');
    } catch {
      showToast(verifyUrl, 'info');
    }
  };

  return (
    <div>
      <div
        className="position-relative p-4 p-md-5 rounded-3 shadow-sm mx-auto"
        style={{
          maxWidth: 880,
          background: 'linear-gradient(135deg, #fffdf8 0%, #f8fafc 100%)',
          color: '#0f172a',
          border: '4px solid #0B1F4D',
          outline: '2px solid #D97706',
          outlineOffset: '-12px',
        }}
      >
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
          <div>
            <div className="fw-bold" style={{ color: '#0B1F4D', letterSpacing: 1.5, fontSize: '1.1rem' }}>
              LAKSHYAM TYPING
            </div>
            <div style={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: 0.8 }}>
              BILINGUAL TYPING ACADEMY • TYPE FASTER • LEARN BETTER • IMPROVE TOGETHER
            </div>
          </div>
          <Badge bg="success" className="d-inline-flex align-items-center gap-1 px-2 py-1">
            <ShieldCheck size={14} /> Verified Credential
          </Badge>
        </div>

        <div className="text-center my-3">
          <h2 className="fw-bold mb-2" style={{ color: '#101827', letterSpacing: 1 }}>
            CERTIFICATE OF ACHIEVEMENT
          </h2>
          <div className="mx-auto mb-3" style={{ width: 160, height: 3, background: '#F59E0B' }} />

          <div className="text-uppercase mb-1" style={{ color: '#475569', fontSize: '0.78rem', letterSpacing: 1.5 }}>
            This is proudly presented to
          </div>
          <div
            className="fw-bold my-2 pb-2 mx-auto"
            style={{
              fontSize: 'clamp(1.6rem, 3.5vw, 2.3rem)',
              color: '#4F46E5',
              borderBottom: '1px solid #CBD5E1',
              maxWidth: 460,
            }}
          >
            {certificate.recipientName}
          </div>

          <h5 className="fw-bold mt-3 mb-1" style={{ color: '#0f172a' }}>
            {certificate.title}
          </h5>
          <p className="small mx-auto mb-0" style={{ color: '#334155', maxWidth: 620 }}>
            {certificate.achievementText}
          </p>
        </div>

        <div
          className="row g-2 text-center rounded-3 p-3 my-4"
          style={{ background: '#F8FAFC', border: '1px solid #CBD5E1' }}
        >
          <div className="col-6 col-md-3">
            <div className="fw-bold fs-5" style={{ color: '#2563EB' }}>
              {certificate.verifiedWPM} WPM
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', letterSpacing: 0.6 }}>VERIFIED SPEED</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="fw-bold fs-5" style={{ color: '#16A34A' }}>
              {certificate.verifiedAccuracy}%
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', letterSpacing: 0.6 }}>VERIFIED ACCURACY</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="fw-bold fs-6 mt-1" style={{ color: '#7C3AED' }}>
              {trackLabel}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', letterSpacing: 0.6 }}>LANGUAGE TRACK</div>
          </div>
          <div className="col-6 col-md-3">
            <div className="fw-bold fs-6 mt-1" style={{ color: '#0F172A' }}>
              {issuedStr}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#64748b', letterSpacing: 0.6 }}>ISSUED DATE</div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 pt-2">
          <div>
            <div className="fw-bold small" style={{ color: '#0F172A' }}>
              Lakshyam Typing Verification Board
            </div>
            <div className="small" style={{ color: '#475569' }}>
              Certificate ID: <strong>{certificate.certificateId}</strong>
            </div>
            <div className="small" style={{ color: '#2563EB', wordBreak: 'break-all', fontSize: '0.75rem' }}>
              {verifyUrl}
            </div>
          </div>

          <div
            className="d-flex flex-column align-items-center justify-content-center rounded-circle text-center"
            style={{
              width: 78,
              height: 78,
              background: '#FEF3C7',
              border: '3px solid #D97706',
              boxShadow: 'inset 0 0 0 2px #0B1F4D',
            }}
          >
            <span style={{ fontSize: '0.55rem', fontWeight: 700, color: '#0B1F4D' }}>OFFICIAL</span>
            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#B45309' }}>VERIFIED</span>
            <span style={{ fontSize: '0.5rem', color: '#475569' }}>AUTHENTIC</span>
          </div>

          <div className="text-center">
            {qrDataUrl && (
              <div className="p-1 bg-white rounded border d-inline-block">
                <img src={qrDataUrl} alt={`QR code for ${certificate.certificateId}`} width={76} height={76} />
              </div>
            )}
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#0B1F4D', letterSpacing: 0.5 }}>
              SCAN TO VERIFY
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-center flex-wrap gap-2 mt-3 d-print-none">
        <Button
          as="a"
          href={getCertificatePdfUrl(certificate.certificateId)}
          target="_blank"
          rel="noreferrer"
          variant="primary"
          size="sm"
        >
          <Download size={15} className="me-1" /> Download PDF
        </Button>
        <Button variant="outline-secondary" size="sm" onClick={handleCopyLink}>
          <Copy size={15} className="me-1" /> Copy Verify Link
        </Button>
        {showOpenVerify && (
          <Button as={Link} to={verifyPath} variant="outline-success" size="sm">
            <ExternalLink size={15} className="me-1" /> Open Verification Page
          </Button>
        )}
        <Button variant="outline-dark" size="sm" onClick={() => window.print()}>
          <Printer size={15} className="me-1" /> Print
        </Button>
      </div>
    </div>
  );
};

export default InteractiveCertificate;
