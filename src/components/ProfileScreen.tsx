import { useEffect, useState } from 'react';
import { TopBar } from './primitives';
import { store } from '../game/store';

// ── Types ────────────────────────────────────────────────────────────

export interface MedkitStats {
  totalPatients: number;
  lastSession: string | null;
  casesById: Record<string, number>;
  erCases: number;
  polyclinicCases: number;
}

const STATS_KEY = 'medkit_stats';

function readStats(): MedkitStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { totalPatients: 0, lastSession: null, casesById: {}, erCases: 0, polyclinicCases: 0 };
    return JSON.parse(raw) as MedkitStats;
  } catch {
    return { totalPatients: 0, lastSession: null, casesById: {}, erCases: 0, polyclinicCases: 0 };
  }
}

/** Save a completed session to medkit_stats. Call this when a case finishes. */
export function recordPatientSession(caseId: string, clinicType: 'er' | 'polyclinic' = 'polyclinic') {
  try {
    const stats = readStats();
    stats.totalPatients = (stats.totalPatients || 0) + 1;
    stats.lastSession = new Date().toISOString();
    stats.casesById = stats.casesById || {};
    stats.casesById[caseId] = (stats.casesById[caseId] || 0) + 1;
    if (clinicType === 'er') {
      stats.erCases = (stats.erCases || 0) + 1;
    } else {
      stats.polyclinicCases = (stats.polyclinicCases || 0) + 1;
    }
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* storage unavailable — non-fatal */
  }
}

// ── Helper utilities ─────────────────────────────────────────────────

function formatDate(isoString: string | null): string {
  if (!isoString) return 'Never';
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getMostPracticedCase(casesById: Record<string, number>): { id: string; count: number } | null {
  const entries = Object.entries(casesById);
  if (entries.length === 0) return null;
  const [id, count] = entries.reduce((max, cur) => cur[1] > max[1] ? cur : max);
  return { id, count };
}

function friendlyCaseLabel(caseId: string): string {
  return caseId
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ── Sub-components ───────────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
  icon?: string;
}

function MetricCard({ label, value, sub, accent = 'var(--secondary)', icon }: MetricCardProps) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--r-lg)',
        padding: '20px 24px',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: '8px 8px 0 0' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        {icon && <span style={{ fontSize: 18 }}>{icon}</span>}
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1, color: 'var(--text)', letterSpacing: '-0.02em' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 4 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

interface CaseBreakdownBarProps {
  label: string;
  count: number;
  total: number;
  color: string;
}

function CaseBreakdownBar({ label, count, total, color }: CaseBreakdownBarProps) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-2)' }}>{count} cases · {pct}%</span>
      </div>
      <div style={{ height: 8, background: 'var(--border)', borderRadius: 'var(--r-pill)', overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: color,
            borderRadius: 'var(--r-pill)',
            transition: 'width 600ms ease',
          }}
        />
      </div>
    </div>
  );
}

// ── ProfileScreen ─────────────────────────────────────────────────────

export function ProfileScreen() {
  const [stats, setStats] = useState<MedkitStats>(readStats());

  useEffect(() => {
    // Refresh stats from localStorage on mount and whenever storage changes
    // (e.g. another tab, or after endConsultation writes to localStorage)
    const refresh = () => setStats(readStats());
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const mostPracticed = getMostPracticedCase(stats.casesById);
  const caseCount = Object.keys(stats.casesById).length;
  const total = stats.totalPatients;

  return (
    <div className="screen" style={{ background: 'var(--bg)', overflowY: 'auto' }}>
      <TopBar here={0} steps={['Profile']} />

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px 60px' }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
            TRAINING DASHBOARD
          </div>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: 'var(--primary)', margin: 0 }}>
            Your Practice Statistics
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: 15, color: 'var(--text-2)' }}>
            Track your patient encounters and clinical performance across all specialties.
          </p>
        </div>

        {/* Key metrics row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
          <MetricCard
            label="Total Patients Seen"
            value={total > 0 ? total : '—'}
            sub={total === 0 ? 'Complete your first case to start tracking' : `Across ${caseCount} unique case${caseCount !== 1 ? 's' : ''}`}
            accent="var(--secondary)"
            icon="👤"
          />
          <MetricCard
            label="Last Session"
            value={total > 0 ? formatDate(stats.lastSession).split(',')[0] : '—'}
            sub={total > 0 ? formatDate(stats.lastSession) : 'No sessions recorded yet'}
            accent="var(--accent)"
            icon="📅"
          />
          <MetricCard
            label="Most Practiced"
            value={mostPracticed ? `${mostPracticed.count}×` : '—'}
            sub={mostPracticed ? friendlyCaseLabel(mostPracticed.id) : 'No repeated cases yet'}
            accent="var(--primary)"
            icon="⭐"
          />
        </div>

        {/* Main content grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
          {/* Left: case breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Clinic breakdown */}
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-lg)',
                padding: '20px 24px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
                CASES BY CLINIC TYPE
              </div>
              {total === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                  No cases completed yet. Start a session to see your breakdown.
                </div>
              ) : (
                <>
                  <CaseBreakdownBar
                    label="Polyclinic (GP)"
                    count={stats.polyclinicCases || 0}
                    total={total}
                    color="var(--secondary)"
                  />
                  <CaseBreakdownBar
                    label="Emergency Room"
                    count={stats.erCases || 0}
                    total={total}
                    color="var(--danger)"
                  />
                </>
              )}
            </div>

            {/* Case frequency table */}
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-lg)',
                padding: '20px 24px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                CASES PRACTICED
              </div>
              {caseCount === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
                  No cases yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
                  {Object.entries(stats.casesById)
                    .sort(([, a], [, b]) => b - a)
                    .map(([id, count]) => (
                      <div
                        key={id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: 'var(--surface-alt)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                          {friendlyCaseLabel(id)}
                        </span>
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            padding: '2px 8px',
                            background: count > 2 ? 'var(--success-light)' : 'var(--sky)',
                            color: count > 2 ? 'var(--success)' : 'var(--secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--r-sm)',
                          }}
                        >
                          {count}×
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: actions + tips */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Quick actions */}
            <div
              style={{
                background: 'var(--primary)',
                border: '1px solid var(--primary)',
                borderRadius: 'var(--r-lg)',
                padding: '20px 24px',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                QUICK ACTIONS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 'var(--r-md)',
                    padding: '12px 16px',
                    color: 'white',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 150ms',
                  }}
                  onClick={() => store.setScreen('mode')}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
                >
                  ▶ Start a new session
                </button>
                <button
                  type="button"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 'var(--r-md)',
                    padding: '12px 16px',
                    color: 'rgba(255,255,255,0.85)',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 150ms',
                  }}
                  onClick={() => store.setScreen('library')}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                >
                  Browse case library →
                </button>
                <button
                  type="button"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 'var(--r-md)',
                    padding: '12px 16px',
                    color: 'rgba(255,255,255,0.85)',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 150ms',
                  }}
                  onClick={() => store.setScreen('history')}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                >
                  Review evaluation history →
                </button>
                <button
                  type="button"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 'var(--r-md)',
                    padding: '12px 16px',
                    color: 'rgba(255,255,255,0.85)',
                    fontFamily: 'inherit',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background 150ms',
                  }}
                  onClick={() => store.setScreen('home')}
                  onMouseOver={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                  onMouseOut={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
                >
                  ← Back to dashboard
                </button>
              </div>
            </div>

            {/* Performance insight */}
            <div
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--r-lg)',
                padding: '20px 24px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
                PERFORMANCE INSIGHT
              </div>
              {total === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>
                    Complete your first patient encounter to unlock performance insights, including domain scores and areas for improvement.
                  </div>
                  <div
                    style={{
                      background: 'var(--sky)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--r-sm)',
                      padding: '10px 14px',
                      fontSize: 13,
                      color: 'var(--primary)',
                      fontWeight: 600,
                    }}
                  >
                    Tip: Start with a Polyclinic case — they're great for practising structured history-taking.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    style={{
                      background: 'var(--success-light)',
                      border: '1px solid #6ee7b7',
                      borderRadius: 'var(--r-sm)',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)', marginBottom: 4 }}>
                      Active learner
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.5 }}>
                      You've seen {total} patient{total !== 1 ? 's' : ''} across {caseCount} case type{caseCount !== 1 ? 's' : ''}.
                      {mostPracticed && ` Your most practiced scenario is "${friendlyCaseLabel(mostPracticed.id)}" (${mostPracticed.count}×).`}
                    </div>
                  </div>
                  {mostPracticed && mostPracticed.count > 2 && (
                    <div
                      style={{
                        background: 'var(--warning-light)',
                        border: '1px solid #fde68a',
                        borderRadius: 'var(--r-sm)',
                        padding: '12px 14px',
                        fontSize: 13,
                        color: 'var(--text)',
                        lineHeight: 1.5,
                      }}
                    >
                      <strong>Breadth tip:</strong> You've repeated the same case {mostPracticed.count} times. Try a different specialty to broaden your differential diagnosis skills.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Reset stats */}
            {total > 0 && (
              <div style={{ textAlign: 'right' }}>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: 12,
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    padding: '4px 8px',
                  }}
                  onClick={() => {
                    if (window.confirm('Reset all practice statistics? This cannot be undone.')) {
                      localStorage.removeItem(STATS_KEY);
                      setStats(readStats());
                    }
                  }}
                >
                  Reset statistics
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
