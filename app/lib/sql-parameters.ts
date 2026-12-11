// Only application-authored statements reach the private database RPC.
// Quote values separately, while preserving question marks inside SQL strings.
export function bindSQL(sql: string, values: unknown[]) {
  let out = '', quote = '', index = 0;
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (quote) {
      out += c;
      if (c === quote) {
        if (sql[i + 1] === quote) out += sql[++i];
        else quote = '';
      }
    } else if (c === "'" || c === '"') { quote = c; out += c; }
    else if (c === '?') {
      if (index >= values.length) throw new Error('Missing SQL parameter');
      const value = values[index++];
      if (value === null || value === undefined) out += 'NULL';
      else if (typeof value === 'number' && Number.isFinite(value)) out += String(value);
      else if (typeof value === 'boolean') out += value ? 'TRUE' : 'FALSE';
      else if (typeof value === 'string') out += "'" + value.replaceAll("'", "''") + "'";
      else throw new Error('Unsupported SQL parameter');
    } else out += c;
  }
  if (quote || index !== values.length) throw new Error('Invalid SQL parameters');
  if (/^\s*INSERT OR IGNORE\b/i.test(out)) out = out.replace(/INSERT OR IGNORE/i, 'INSERT') + ' ON CONFLICT DO NOTHING';
  return out;
}
