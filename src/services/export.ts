/**
 * Excel ile uyumlu UTF-8 BOM destekli CSV dışa aktarma yardımcısı.
 */
export function exportToCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const escCsv = (val: string | number) => {
    const s = String(val ?? '');
    return '"' + s.replace(/"/g, '""') + '"';
  };
  const csv = [headers, ...rows]
    .map((line) => line.map(escCsv).join(';'))
    .join('\r\n');
  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
