import React from 'react';
import { Search } from 'lucide-react';

export const STATUS_FILTERS = ['All', 'Processing', 'Report Ready', 'Failed'];

export function filterCases(cases, { query = '', status = 'All' } = {}) {
  const q = query.trim().toLowerCase();
  return cases.filter((c) => {
    if (status !== 'All' && c.status !== status) return false;
    if (!q) return true;
    return [c.filename, c.oem, c.hashSHA256, c.hashMD5]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });
}

export default function CaseFilterBar({ query, status, onQuery, onStatus }) {
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
      {/* Search */}
      <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
        <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-fg-disabled)', pointerEvents: 'none' }} />
        <input
          className="glass-input"
          style={{ paddingLeft: 36 }}
          placeholder="Search filename, vendor or hash…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </div>
      {/* Status filter */}
      <select
        className="glass-input"
        style={{ width: 'auto', minWidth: 150 }}
        value={status}
        onChange={(e) => onStatus(e.target.value)}
      >
        {STATUS_FILTERS.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );
}
