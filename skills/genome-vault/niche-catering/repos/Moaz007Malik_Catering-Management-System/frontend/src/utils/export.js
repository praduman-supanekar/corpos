export function downloadCSV(rows, filename = 'export.csv') {
  if (!rows?.length) return;
  const keys = Object.keys(rows[0]);
  const escape = (v) => {
    const s = v == null ? '' : String(v);
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [keys.join(','), ...rows.map((r) => keys.map((k) => escape(flatten(r[k]))).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function downloadJSON(data, filename = 'export.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function flatten(val) {
  if (val && typeof val === 'object' && !Array.isArray(val)) {
    if (val.firstName) return `${val.firstName} ${val.lastName || ''}`.trim();
    return JSON.stringify(val);
  }
  if (Array.isArray(val)) return val.join('; ');
  return val;
}
