import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// ── Device icon SVGs ────────────────────────────────────────────────────────
const IconBrowser = ({ active }) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <circle cx={10} cy={10} r={8.5} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} />
    <path d="M10 3.5 C7 3.5 5 6.5 5 10 C5 13.5 7 16.5 10 16.5 C13 16.5 15 13.5 15 10 C15 6.5 13 3.5 10 3.5Z"
      stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.2} fill="none" />
    <line x1={3.5} y1={10} x2={16.5} y2={10} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.2} />
    <line x1={10} y1={3.5} x2={10} y2={16.5} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.2} />
  </svg>
);

const IconMonitor = ({ active }) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <rect x={2} y={3.5} width={16} height={11} rx={2} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} />
    <path d="M7.5 16.5 L12.5 16.5" stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} strokeLinecap="round" />
    <line x1={10} y1={14.5} x2={10} y2={16.5} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} />
  </svg>
);

const IconPhone = ({ active }) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <rect x={6} y={2} width={8} height={16} rx={2} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} />
    <circle cx={10} cy={15.5} r={0.8} fill={active ? '#fff' : '#22C55E'} />
    <line x1={8.5} y1={4} x2={11.5} y2={4} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.2} strokeLinecap="round" />
  </svg>
);

const IconLaptop = ({ active }) => (
  <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <rect x={3} y={4} width={14} height={10} rx={1.5} stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.5} />
    <path d="M1 14.5 L19 14.5 L17.5 17 L2.5 17 Z" stroke={active ? '#fff' : '#22C55E'} strokeWidth={1.2} strokeLinejoin="round" fill="none" />
  </svg>
);

const ICON_MAP = { browser: IconBrowser, monitor: IconMonitor, phone: IconPhone, laptop: IconLaptop };

// ── Resolution list ─────────────────────────────────────────────────────────
const RESOLUTIONS = [
  { id: 0, label: '1692×808',      type: 'browser', w: 1692, h: 808  },
  { id: 1, label: '934×667',       type: 'browser', w: 934,  h: 667  },
  { id: 2, label: 'Desktop HD',    type: 'monitor', w: 1920, h: 1080 },
  { id: 3, label: 'iPhone 8',      type: 'phone',   w: 375,  h: 667  },
  { id: 4, label: 'iPhone 11 Pro', type: 'phone',   w: 375,  h: 812  },
  { id: 5, label: 'MacBook "13',   type: 'laptop',  w: 1280, h: 800  },
  { id: 6, label: 'Display "27',   type: 'monitor', w: 2560, h: 1440 },
];

// ── Traffic lights ──────────────────────────────────────────────────────────
const TrafficLights = () => (
  <div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
    {['#FF5F57', '#FFBD2E', '#28C840'].map((c) => (
      <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c, flexShrink: 0 }} />
    ))}
  </div>
);

// ── Webpage content mockup ──────────────────────────────────────────────────
function WebpageContent({ resW }) {
  const isMobile = resW < 500;
  return (
    <div style={{ padding: isMobile ? '20px 16px' : '28px 36px', height: '100%', overflow: 'hidden' }}>
      <h1 style={{
        fontSize: isMobile ? 22 : 32, fontWeight: 800, lineHeight: 1.12,
        letterSpacing: '-0.03em', color: '#0a0a0a', marginBottom: 20,
        maxWidth: isMobile ? 180 : 340,
      }}>
        Fuels and<br />technologies
      </h1>
      <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 12 }}>
        <div style={{
          background: '#bae6fd', borderRadius: 12,
          padding: '16px 18px', flex: 1, minWidth: 0,
        }}>
          <div style={{ fontWeight: 700, fontSize: isMobile ? 13 : 16, color: '#0a0a0a', marginBottom: 6 }}>
            Renewables
          </div>
          <div style={{ fontSize: isMobile ? 11 : 13, color: '#374151', lineHeight: 1.5 }}>
            At the centre of global energy transition
          </div>
        </div>
        {!isMobile && (
          <div style={{
            background: '#d1fae5', borderRadius: 12,
            padding: '16px 18px', flex: 1,
          }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: '#0a0a0a', marginBottom: 6 }}>Natural Gas</div>
            <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>Bridging the transition gap</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────
export default function BrowserResolutions() {
  const [activeId, setActiveId] = useState(1);

  // Auto-cycle through resolutions
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveId((id) => (id + 1) % RESOLUTIONS.length);
    }, 1600);
    return () => clearInterval(timer);
  }, []);

  const activeRes = RESOLUTIONS.find((r) => r.id === activeId);
  const isMobile  = activeRes.w < 500;

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#e8e8e8',
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, sans-serif',
    }}>
      {/* Browser window */}
      <div style={{
        width: 760, borderRadius: 14,
        background: '#fff',
        boxShadow: '0 32px 80px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.10)',
        overflow: 'hidden',
      }}>

        {/* ── Top bar ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 16px',
          background: '#f6f6f6',
          borderBottom: '1px solid #e0e0e0',
        }}>
          <TrafficLights />

          {/* Sidebar toggle */}
          <button style={{
            marginLeft: 6, padding: '3px 7px', border: '1px solid #ddd',
            borderRadius: 6, background: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width={16} height={14} viewBox="0 0 16 14" fill="none">
              <rect x={0.5} y={0.5} width={15} height={13} rx={2.5} stroke="#888" strokeWidth={1}/>
              <line x1={5.5} y1={0.5} x2={5.5} y2={13.5} stroke="#888" strokeWidth={1}/>
            </svg>
          </button>

          {/* Divider */}
          <div style={{ width: 1, height: 18, background: '#e0e0e0' }} />

          {/* Back / Forward */}
          <div style={{ display: 'flex', gap: 8 }}>
            {['‹', '›'].map((a) => (
              <span key={a} style={{ fontSize: 18, color: '#888', cursor: 'default', lineHeight: 1, userSelect: 'none' }}>{a}</span>
            ))}
          </div>

          {/* URL bar */}
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', gap: 6,
            background: '#fff',
            border: '1.5px solid #22C55E',
            borderRadius: 8, padding: '5px 10px',
            boxShadow: '0 0 0 3px rgba(34,197,94,0.12)',
          }}>
            <svg width={13} height={13} viewBox="0 0 13 13" fill="none">
              <circle cx={6.5} cy={6.5} r={5.5} stroke="#22C55E" strokeWidth={1.2}/>
              <path d="M6.5 2.5C5 2.5 4 4.3 4 6.5C4 8.7 5 10.5 6.5 10.5C8 10.5 9 8.7 9 6.5C9 4.3 8 2.5 6.5 2.5Z"
                stroke="#22C55E" strokeWidth={1} fill="none"/>
              <line x1={2} y1={6.5} x2={11} y2={6.5} stroke="#22C55E" strokeWidth={1}/>
            </svg>
            <span style={{ fontSize: 12.5, color: '#555', letterSpacing: '-0.01em' }}>
              archive.are<span style={{ color: '#aaa' }}>na/...</span>
            </span>
          </div>
        </div>

        {/* ── Content area ── */}
        <div style={{ display: 'flex', height: 420 }}>

          {/* Sidebar */}
          <div style={{
            width: 220, borderRight: '1px solid #e0e0e0',
            background: '#fafafa', flexShrink: 0,
            padding: '18px 0',
            overflowY: 'auto',
          }}>
            <div style={{
              fontSize: 12, fontWeight: 500, color: '#888',
              padding: '0 16px 10px',
              letterSpacing: '0.01em',
            }}>
              Resolutions
            </div>

            {RESOLUTIONS.map((res) => {
              const Icon = ICON_MAP[res.type];
              const isActive = res.id === activeId;
              return (
                <motion.div
                  key={res.id}
                  onClick={() => setActiveId(res.id)}
                  animate={{
                    backgroundColor: isActive ? '#22C55E' : 'transparent',
                    marginLeft: isActive ? 8 : 8,
                    marginRight: isActive ? 8 : 8,
                    borderRadius: isActive ? 8 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 12px',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                >
                  <Icon active={isActive} />
                  <span style={{
                    fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                    color: isActive ? '#fff' : '#1a1a1a',
                    flex: 1,
                  }}>
                    {res.label}
                  </span>
                  <AnimatePresence>
                    {isActive && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.7 }}
                        style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', letterSpacing: '0.08em' }}
                      >
                        •••
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Main webpage preview */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#fff' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                style={{ height: '100%' }}
              >
                <WebpageContent resW={activeRes.w} />
              </motion.div>
            </AnimatePresence>

            {/* Resolution badge overlay */}
            <motion.div
              key={`badge-${activeId}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.2 }}
              style={{
                position: 'absolute', bottom: 14, right: 14,
                background: 'rgba(0,0,0,0.62)', backdropFilter: 'blur(6px)',
                borderRadius: 7, padding: '4px 10px',
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
              <span style={{ fontSize: 11.5, fontWeight: 600, color: '#fff', letterSpacing: '0.02em' }}>
                {activeRes.w} × {activeRes.h}
              </span>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
