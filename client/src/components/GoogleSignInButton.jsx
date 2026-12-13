import React, { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const GoogleSignInButton = ({ onSuccess, onError, importGuest = true }) => {
  const { googleLogin } = useAuth();
  const { showToast } = useTheme();
  const btnRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isElectronDesktop = typeof window !== 'undefined' && Boolean(window.electronAuth?.signInWithGoogle);

  const handleDesktopGoogleSignIn = async () => {
    if (!window.electronAuth?.signInWithGoogle) return;
    setBusy(true);
    try {
      const result = await window.electronAuth.signInWithGoogle();
      if (!result?.idToken) throw new Error('No Google ID token received.');
      const data = await googleLogin(result.idToken, importGuest);
      showToast('Signed in with Google!', 'success');
      if (onSuccess) onSuccess(data);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Google sign-in failed.';
      if (onError) onError(msg);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (isElectronDesktop || !clientId || !btnRef.current) return undefined;

    let cancelled = false;
    const renderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setBusy(true);
          try {
            const data = await googleLogin(response.credential, importGuest);
            showToast('Signed in with Google!', 'success');
            if (onSuccess) onSuccess(data);
          } catch (err) {
            const msg = err.response?.data?.message || 'Google sign-in failed.';
            if (onError) onError(msg);
          } finally {
            setBusy(false);
          }
        },
      });
      btnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector('script[data-tm-google-gsi="true"]');
    if (existing) {
      existing.addEventListener('load', renderGoogleButton);
      return () => {
        cancelled = true;
        existing.removeEventListener('load', renderGoogleButton);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.tmGoogleGsi = 'true';
    script.onload = renderGoogleButton;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [clientId, googleLogin, importGuest, isElectronDesktop, onError, onSuccess, showToast]);

  return (
    <div className="my-3">
      <div className="d-flex align-items-center gap-2 text-muted small mb-3">
        <hr className="flex-grow-1 my-0" />
        <span>OR</span>
        <hr className="flex-grow-1 my-0" />
      </div>

      {isElectronDesktop ? (
        <div className="text-center">
          <Button
            type="button"
            variant="outline-light"
            className="w-100 d-flex align-items-center justify-content-center gap-2 border"
            style={{ color: 'var(--tm-text)', backgroundColor: 'var(--tm-surface)' }}
            disabled={busy}
            onClick={handleDesktopGoogleSignIn}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            <span>{busy ? 'Waiting for Google in browser...' : 'Continue with Google'}</span>
          </Button>
        </div>
      ) : clientId ? (
        <div className="d-flex flex-column align-items-center">
          <div ref={btnRef} style={{ minHeight: 42, opacity: busy ? 0.6 : 1 }} />
          {busy && <div className="small text-muted mt-1">Signing in with Google...</div>}
        </div>
      ) : (
        <div className="text-center">
          <Button
            type="button"
            variant="outline-secondary"
            className="w-100 d-flex align-items-center justify-content-center gap-2"
            disabled
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            <span>Continue with Google</span>
          </Button>
          <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
            Add <code>VITE_GOOGLE_CLIENT_ID</code> in <code>client/.env</code> &amp;{' '}
            <code>GOOGLE_CLIENT_ID</code> in <code>server/.env</code> to enable Google Sign-In.
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleSignInButton;
