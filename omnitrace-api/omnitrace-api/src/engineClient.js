// The ONLY place that talks to Harsh's Python engine. Never import Python
// code from Node; always go over HTTP (see engine README for the contract).
const fs = require('fs');
const config = require('./config');

const MOCK_REPORT = {
  case_id: 'mock-engine-case', oem: 'Dahua', oem_detection_confidence: 'high',
  image_md5: 'd41d8cd98f00b204e9800998ecf8427e',
  image_sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  clip_count: 2,
  clips: [
    { clip_id: 'dahua-000000', offset: 512, length: 9000, start_ts: '2026-11-01T10:00:00+00:00', end_ts: null, channel: 0, status: 'carved', codec: null, frame_count: 40, validated: true, md5: 'a'.repeat(32), sha256: 'b'.repeat(64),
      export: { dav: 'mock-engine-case/dahua-000000.dav', mp4: 'mock-engine-case/dahua-000000.mp4', dav_sha256_matches_clip: true } },
    { clip_id: 'dahua-000001', offset: 9600, length: 4200, start_ts: null, end_ts: null, channel: null, status: 'carved', codec: 'H264', md5: 'c'.repeat(32), sha256: 'd'.repeat(64) },
  ],
};

async function processImage(file, { dvrTz } = {}) {
  if (config.engineMode === 'mock') {
    return {
      summary: { case_id: 'mock-engine-case', oem: MOCK_REPORT.oem, oem_confidence: 'high', clip_count: 2,
        report_json_url: '/report/mock-engine-case.json', report_pdf_url: '/report/mock-engine-case.pdf' },
      report: MOCK_REPORT,
    };
  }
  const form = new FormData();
  form.append('image', await fs.openAsBlob(file.path), file.originalname);
  if (dvrTz) form.append('dvr_tz', dvrTz);
  const res = await fetch(`${config.engineUrl}/process`, { method: 'POST', body: form });
  const summary = await res.json();
  if (!res.ok) { const e = new Error(summary.error || 'engine error'); e.status = res.status; throw e; }
  const report = await (await fetch(`${config.engineUrl}${summary.report_json_url}`)).json();
  return { summary, report };
}

// Minimal valid single-page PDF containing the mock report summary.
function buildMockPdf(caseId) {
  const lines = [
    'OmniTrace – Mock Report',
    '',
    `Case ID : ${caseId}`,
    `OEM     : Dahua  (confidence: high)`,
    `Clips   : 2`,
    '',
    'Clip dahua-000000',
    '  Status : carved   Frames: 40   Length: 9000',
    '  Start  : 2026-11-01T10:00:00+00:00',
    '  MD5    : ' + 'a'.repeat(32),
    '  SHA256 : ' + 'b'.repeat(64),
    '',
    'Clip dahua-000001',
    '  Status : carved   Length: 4200',
    '  MD5    : ' + 'c'.repeat(32),
    '  SHA256 : ' + 'd'.repeat(64),
    '',
    'NOTE: Generated in mock mode – no real engine was invoked.',
  ];

  // Build a minimal but standards-compliant PDF manually so we have no extra dependency.
  const textStream = lines.map((l) => `BT /F1 11 Tf 40 ${780 - lines.indexOf(l) * 18} Td (${l.replace(/[()\\]/g, '\\$&')}) Tj ET`).join('\n');

  const objects = [];
  // 1 – catalog, 2 – pages, 3 – page, 4 – font, 5 – content
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  objects[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 4 0 R >> >> >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  objects[5] = `<< /Length ${Buffer.byteLength(textStream)} >>\nstream\n${textStream}\nendstream`;

  let body = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 1; i <= 5; i++) {
    offsets[i] = body.length;
    body += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = body.length;
  body += `xref\n0 6\n0000000000 65535 f \n`;
  for (let i = 1; i <= 5; i++) body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  body += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body);
}

async function fetchReportFile(url) {
  if (config.engineMode === 'mock') {
    // Serve mock content for report files (JSON + PDF). Clip files (.dav/.mp4/.es) are not
    // generated in mock mode — callers that get null should return 501.
    const isReport = url.endsWith('.json') || url.endsWith('.pdf');
    if (!isReport) return null;
    const isJson = url.endsWith('.json');
    const body = isJson
      ? Buffer.from(JSON.stringify(MOCK_REPORT, null, 2))
      : buildMockPdf(MOCK_REPORT.case_id);
    const contentType = isJson ? 'application/json' : 'application/pdf';
    return {
      ok: true,
      headers: { get: (h) => (h === 'content-type' ? contentType : null) },
      arrayBuffer: async () => body,
    };
  }
  return fetch(`${config.engineUrl}${url}`);
}

module.exports = { processImage, fetchReportFile };
