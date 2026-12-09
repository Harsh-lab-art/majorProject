import React from 'react';
import { Play, Download, CheckCircle } from 'lucide-react';

const short = (h) => (h ? `${h.slice(0, 12)}…` : '—');

export default function ClipTable({ clips = [], onPlay, onDownload }) {
  if (!clips.length) return (
    <div style={{ textAlign: 'center', padding: '32px 24px', color: 'var(--color-fg-disabled)' }}>
      <p style={{ fontWeight: 600, color: 'var(--color-fg-muted)', marginBottom: 6 }}>No clips recovered</p>
      <p style={{ fontSize: 13 }}>The engine found no recoverable footage in this image.</p>
    </div>
  );

  return (
    <div style={{ overflowX: 'auto', border: '1px solid rgba(198,205,216,0.4)', borderRadius: 14, background: 'var(--glass-bg)', backdropFilter: 'blur(14px)', marginBottom: 16 }}>
      <table className="data-table" style={{ background: 'transparent' }}>
        <thead>
          <tr>
            <th>Clip ID</th><th>Status</th><th>Frames</th><th>Length</th>
            <th>Start</th><th>End</th><th>MD5</th><th>SHA-256</th><th>Files</th>
          </tr>
        </thead>
        <tbody>
          {clips.map((k) => (
            <tr key={k.clip_id} className="glass-table-row">
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 500 }}>{k.clip_id}</td>
              <td>
                <span className="glass-badge" style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>{k.status}</span>
              </td>
              <td style={{ color: 'var(--color-fg-muted)' }}>{k.frame_count ?? '—'}</td>
              <td style={{ color: 'var(--color-fg-muted)' }}>{k.length ? k.length.toLocaleString() : '—'}</td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-fg-muted)' }}>{k.start_ts || 'unknown'}</td>
              <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-fg-muted)' }}>{k.end_ts || '—'}</td>
              <td title={k.md5}><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-accent-blue)', background: 'rgba(59,110,224,0.08)', padding: '2px 6px', borderRadius: 4 }}>{short(k.md5)}</span></td>
              <td title={k.sha256}><span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-accent-blue)', background: 'rgba(59,110,224,0.08)', padding: '2px 6px', borderRadius: 4 }}>{short(k.sha256)}</span></td>
              <td>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  {k.export?.mp4 && onPlay && (
                    <button type="button" onClick={() => onPlay(k)} title="Play MP4"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--neo-bg)', boxShadow: 'var(--shadow-neo-subtle)', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', color: 'var(--color-accent-green)', fontFamily: 'var(--font-sans)', transition: 'all 0.15s' }}>
                      <Play size={11} /> Play
                    </button>
                  )}
                  {k.export?.dav && onDownload && (
                    <button type="button" onClick={() => onDownload(k, 'dav')} title="Download .dav"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--neo-bg)', boxShadow: 'var(--shadow-neo-subtle)', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, fontWeight: 600, cursor: 'pointer', color: 'var(--color-accent-blue)', fontFamily: 'var(--font-sans)', transition: 'all 0.15s' }}>
                      <Download size={11} /> .dav
                    </button>
                  )}
                  {k.export?.dav_sha256_matches_clip && (
                    <CheckCircle size={13} color="var(--color-accent-green)" title="SHA-256 of .dav matches clip hash" />
                  )}
                  {!k.export && <span style={{ color: 'var(--color-fg-disabled)', fontSize: 12 }}>—</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
