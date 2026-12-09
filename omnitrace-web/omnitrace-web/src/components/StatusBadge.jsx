import React from 'react';

export const STATUS_STYLES = {
  Processing:    'badge badge-processing',
  Recovered:     'badge badge-recovered',
  Hashed:        'badge badge-hashed',
  'Report Ready':'badge badge-ready',
  Failed:        'badge badge-failed',
};

const NEO_MAP = {
  Processing:    { cls: 'neo-badge neo-badge-unverified', dot: 'var(--color-accent-amber)' },
  Recovered:     { cls: 'neo-badge',                     dot: 'var(--color-accent-blue)'  },
  Hashed:        { cls: 'neo-badge',                     dot: 'var(--color-accent-blue)'  },
  'Report Ready':{ cls: 'neo-badge neo-badge-verified',  dot: 'var(--color-accent-green)' },
  Failed:        { cls: 'neo-badge neo-badge-failed',    dot: 'var(--color-accent-red)'   },
};

export default function StatusBadge({ status }) {
  const neo = NEO_MAP[status];
  if (!neo) return <span className="neo-badge">{status || 'Unknown'}</span>;
  return (
    <span className={neo.cls} style={{ fontSize: 11, letterSpacing: '0.4px', flexShrink: 0 }}>
      {status}
    </span>
  );
}
