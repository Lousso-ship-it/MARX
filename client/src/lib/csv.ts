export async function fetchCSV(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch CSV: ${url}`);
  return res.text();
}

// Robust CSV parser: handles quoted fields, commas inside quotes, and escaped quotes
export function parseCSVRows(csv: string): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  while (i < csv.length) {
    const char = csv[i];
    if (char === '"') {
      if (inQuotes && csv[i + 1] === '"') {
        field += '"';
        i += 2;
        continue;
      }
      inQuotes = !inQuotes;
      i++;
      continue;
    }
    if (char === ',' && !inQuotes) {
      current.push(field);
      field = '';
      i++;
      continue;
    }
    if ((char === '\n' || char === '\r') && !inQuotes) {
      // End of line
      if (field.length > 0 || current.length > 0) {
        current.push(field);
        rows.push(current);
      }
      field = '';
      current = [];
      // consume CRLF
      if (char === '\r' && csv[i + 1] === '\n') i++;
      i++;
      continue;
    }
    field += char;
    i++;
  }
  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }
  return rows.filter(r => r.length > 0);
}


