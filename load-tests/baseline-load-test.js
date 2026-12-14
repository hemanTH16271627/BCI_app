const fs = require('fs');
const path = require('path');
const ExcelJS = require(require.resolve('exceljs', {
  paths: [
    path.join(__dirname, 'node_modules'),
    path.join(__dirname, '..', 'selenium-tests', 'node_modules'),
    path.join(__dirname, '..', 'appium-tests', 'node_modules')
  ]
}));

const TARGET_URL = (process.env.TARGET_URL || 'http://localhost:5000').replace(/\/+$/, '');
const VUS = Number(process.env.VUS || 100);
const DURATION_SEC = Number(process.env.DURATION_SEC || 60);
const REPORT_DIR = path.join(__dirname, 'reports');
const EXCEL_PATH = path.join(REPORT_DIR, 'baseline_load_report.xlsx');

const ENDPOINTS = [
  '/api/health',
  '/api/businesses',
  '/api/investors',
  '/api/resources',
  '/api/jobs'
];

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function runVirtualUser(vuId, endTimeMs, records) {
  let reqNum = 0;
  while (Date.now() < endTimeMs) {
    const endpoint = ENDPOINTS[(vuId + reqNum) % ENDPOINTS.length];
    reqNum += 1;
    const t0 = performance.now();
    try {
      const res = await fetch(`${TARGET_URL}${endpoint}`, {
        signal: AbortSignal.timeout(5000)
      });
      await res.arrayBuffer();
      const latencyMs = performance.now() - t0;
      records.push({
        endpoint,
        status: res.status,
        latencyMs,
        ok: res.status < 500
      });
    } catch (err) {
      const latencyMs = performance.now() - t0;
      records.push({
        endpoint,
        status: 0,
        latencyMs,
        ok: false,
        error: err.message
      });
    }
    // Small pacing delay so 100 concurrent VUs sustain continuous realistic traffic for 60s
    await new Promise(r => setTimeout(r, 25));
  }
}

async function generateExcelReport(summary, endpointRows) {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const wb = new ExcelJS.Workbook();
  wb.creator = 'TieUP Baseline Load Test';
  wb.created = new Date();

  const s1 = wb.addWorksheet('Load Test Summary');
  s1.columns = [
    { header: 'Metric', key: 'metric', width: 34 },
    { header: 'Value', key: 'value', width: 46 }
  ];
  s1.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  s1.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3C6E' } };

  s1.addRows([
    { metric: 'Test Type', value: 'Baseline / Load Testing' },
    { metric: 'Target Base URL', value: TARGET_URL },
    { metric: 'Virtual Users (Concurrent)', value: VUS },
    { metric: 'Test Duration', value: `${summary.elapsedSec}s (Configured ${DURATION_SEC}s)` },
    { metric: 'Total Requests Sent', value: summary.totalRequests },
    { metric: 'Requests Per Second (RPS)', value: `${summary.rps} req/sec` },
    { metric: 'Average Response Time', value: `${summary.avgMs} ms` },
    { metric: 'Min Response Time', value: `${summary.minMs} ms` },
    { metric: 'p95 Response Time', value: `${summary.p95Ms} ms` },
    { metric: 'Max Response Time', value: `${summary.maxMs} ms` },
    { metric: 'HTTP 2xx Responses', value: summary.status2xx },
    { metric: 'HTTP 429 (Rate Limited) Responses', value: summary.status429 },
    { metric: 'HTTP 5xx / Network Errors', value: summary.failures }
  ]);

  const s2 = wb.addWorksheet('Endpoint Breakdown');
  s2.columns = [
    { header: 'Endpoint', key: 'endpoint', width: 26 },
    { header: 'Total Requests', key: 'total', width: 16 },
    { header: 'RPS', key: 'rps', width: 14 },
    { header: 'Avg (ms)', key: 'avgMs', width: 12 },
    { header: 'Min (ms)', key: 'minMs', width: 12 },
    { header: 'p95 (ms)', key: 'p95Ms', width: 12 },
    { header: 'Max (ms)', key: 'maxMs', width: 12 },
    { header: 'HTTP 200', key: 'status2xx', width: 12 },
    { header: 'HTTP 429', key: 'status429', width: 12 },
    { header: 'Errors (5xx/Net)', key: 'failures', width: 16 }
  ];
  s2.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  s2.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3C6E' } };
  endpointRows.forEach(r => s2.addRow(r));

  await wb.xlsx.writeFile(EXCEL_PATH);
}

async function main() {
  console.log(`[LOAD] Starting Baseline Load Test: ${VUS} Virtual Users for ${DURATION_SEC}s against ${TARGET_URL}...`);
  const records = [];
  const startMs = Date.now();
  const endTimeMs = startMs + DURATION_SEC * 1000;

  const workers = Array.from({ length: VUS }, (_, idx) => runVirtualUser(idx, endTimeMs, records));
  await Promise.all(workers);

  const elapsedSec = Math.max(0.001, (Date.now() - startMs) / 1000);
  const latencies = records.map(r => r.latencyMs).sort((a, b) => a - b);
  const totalRequests = records.length;
  const rps = (totalRequests / elapsedSec).toFixed(2);
  const avgMs = latencies.length ? (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2) : '0.00';
  const minMs = latencies.length ? latencies[0].toFixed(2) : '0.00';
  const p95Ms = percentile(latencies, 95).toFixed(2);
  const maxMs = latencies.length ? latencies[latencies.length - 1].toFixed(2) : '0.00';
  const status2xx = records.filter(r => r.status >= 200 && r.status < 300).length;
  const status429 = records.filter(r => r.status === 429).length;
  const failures = records.filter(r => r.status === 0 || r.status >= 500).length;

  const endpointRows = ENDPOINTS.map(ep => {
    const sub = records.filter(r => r.endpoint === ep);
    const lats = sub.map(r => r.latencyMs).sort((a, b) => a - b);
    return {
      endpoint: ep,
      total: sub.length,
      rps: (sub.length / elapsedSec).toFixed(2),
      avgMs: lats.length ? (lats.reduce((a, b) => a + b, 0) / lats.length).toFixed(2) : '0.00',
      minMs: lats.length ? lats[0].toFixed(2) : '0.00',
      p95Ms: percentile(lats, 95).toFixed(2),
      maxMs: lats.length ? lats[lats.length - 1].toFixed(2) : '0.00',
      status2xx: sub.filter(r => r.status >= 200 && r.status < 300).length,
      status429: sub.filter(r => r.status === 429).length,
      failures: sub.filter(r => r.status === 0 || r.status >= 500).length
    };
  });

  const summary = {
    elapsedSec: elapsedSec.toFixed(2),
    totalRequests,
    rps,
    avgMs,
    minMs,
    p95Ms,
    maxMs,
    status2xx,
    status429,
    failures
  };

  await generateExcelReport(summary, endpointRows);

  console.log(`[LOAD] Complete: ${totalRequests} requests in ${summary.elapsedSec}s (${rps} req/sec)`);
  console.log(`[LOAD] Response Time: Avg=${avgMs}ms, Min=${minMs}ms, p95=${p95Ms}ms, Max=${maxMs}ms`);
  console.log(`[LOAD] Statuses: 2xx=${status2xx}, 429=${status429}, 5xx/Errors=${failures}`);
  console.log(`[LOAD] Excel report generated: ${EXCEL_PATH}`);
  process.exit(failures > 0 && status2xx === 0 ? 1 : 0);
}

main();
