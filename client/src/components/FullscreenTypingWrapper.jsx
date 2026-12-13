import React, { useEffect } from 'react';
import { Button } from 'react-bootstrap';
import { Maximize2, Minimize2 } from 'lucide-react';

export const requestBrowserFullscreen = () => {
  try {
    if (!document.fullscreenElement && document.documentElement?.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch {
    // Ignore browser gesture restrictions
  }
};

export const exitBrowserFullscreen = () => {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch {
    // Ignore
  }
};

const FullscreenTypingWrapper = ({
  isFullscreen,
  onFullscreenChange,
  title,
  toolbar,
  children,
}) => {
  useEffect(() => {
    requestBrowserFullscreen();
    return () => {
      exitBrowserFullscreen();
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        onFullscreenChange(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [onFullscreenChange]);

  const handleToggle = () => {
    if (isFullscreen) {
      onFullscreenChange(false);
      exitBrowserFullscreen();
    } else {
      onFullscreenChange(true);
      requestBrowserFullscreen();
    }
  };

  return (
    <div
      style={
        isFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 1080,
              backgroundColor: 'var(--tm-bg)',
              overflowY: 'auto',
              padding: '12px 24px 24px',
            }
          : undefined
      }
    >
      <div className="w-100">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <Button
              variant={isFullscreen ? 'outline-secondary' : 'outline-primary'}
              size="sm"
              onClick={handleToggle}
              className="d-flex align-items-center gap-1 text-nowrap"
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
            </Button>
            {title && <h5 className="mb-0 fw-bold">{title}</h5>}
          </div>
          {toolbar && <div className="d-flex align-items-center gap-2 flex-wrap">{toolbar}</div>}
        </div>
        {children}
      </div>
    </div>
  );
};

export default FullscreenTypingWrapper;
