import { useEffect } from 'react';
import { store } from '../game/store';

export function SplashScreen() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        store.beginFromSplash();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      className="screen"
      onClick={() => store.beginFromSplash()}
      style={{
        background: 'linear-gradient(135deg, #0f2440 0%, #1a3c5e 55%, #1e5080 100%)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle grid overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}
      />

      {/* Decorative accent circles */}
      <div style={{
        position: 'absolute',
        top: -120, right: -120,
        width: 400, height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(45,125,210,0.2) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: -80, left: -80,
        width: 300, height: 300,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(23,165,137,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Medical cross icon */}
      <div className="popin" style={{ animationDelay: '0s', marginBottom: 32 }}>
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <rect x="26" y="4" width="20" height="64" rx="8" fill="#2d7dd2" opacity="0.9" />
          <rect x="4" y="26" width="64" height="20" rx="8" fill="#2d7dd2" opacity="0.9" />
          <rect x="28" y="6" width="16" height="60" rx="6" fill="white" opacity="0.15" />
          <rect x="6" y="28" width="60" height="16" rx="6" fill="white" opacity="0.15" />
        </svg>
      </div>

      {/* Main title */}
      <div className="popin" style={{ animationDelay: '0.05s', textAlign: 'center', marginBottom: 16 }}>
        <div style={{
          fontFamily: "'Inter', system-ui, sans-serif",
          fontWeight: 800,
          fontSize: 72,
          lineHeight: 1,
          letterSpacing: '-0.04em',
          color: 'white',
          display: 'flex',
          alignItems: 'baseline',
          gap: 2,
        }}>
          <span style={{ color: '#60a5fa' }}>med</span>
          <span style={{ color: '#34d399' }}>kit</span>
        </div>
      </div>

      {/* Tagline */}
      <div className="popin" style={{ animationDelay: '0.15s', marginBottom: 48, textAlign: 'center' }}>
        <div style={{
          fontSize: 18,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.7)',
          letterSpacing: '0.01em',
          maxWidth: 480,
          lineHeight: 1.5,
        }}>
          Clinical simulation for OSCE preparation.
          <br />
          Practise history-taking, examination &amp; diagnosis.
        </div>
      </div>

      {/* CTA button */}
      <div className="popin" style={{ animationDelay: '0.25s', marginBottom: 20 }}>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); store.beginFromSplash(); }}
          style={{
            background: 'linear-gradient(135deg, #2d7dd2, #1a5fa8)',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 10,
            padding: '16px 40px',
            fontSize: 17,
            fontWeight: 700,
            fontFamily: "'Inter', system-ui, sans-serif",
            cursor: 'pointer',
            boxShadow: '0 4px 24px rgba(45,125,210,0.4)',
            letterSpacing: '0.01em',
            transition: 'all 180ms ease',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #3d8de2, #2469b8)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #2d7dd2, #1a5fa8)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Enter the clinic →
        </button>
      </div>

      {/* Space hint */}
      <div className="popin" style={{ animationDelay: '0.4s' }}>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 500, letterSpacing: '0.08em' }}>
          PRESS{' '}
          <span style={{
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 5,
            padding: '1px 8px',
            fontFamily: 'monospace',
          }}>SPACE</span>
          {' '}TO CONTINUE
        </div>
      </div>

      {/* Bottom tag */}
      <div style={{
        position: 'absolute',
        bottom: 24,
        fontSize: 11,
        color: 'rgba(255,255,255,0.25)',
        fontWeight: 500,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
      }}>
        Clinical Training Platform · OSCE Ready
      </div>
    </div>
  );
}
