// Display-layer brand cleanup: old CMS copy still names the brand «لون» in
// specific phrases. Rewrite only those brand phrases to «دهانات المستقبل»;
// the word لون meaning "colour" (اختيار اللون، لون الجدار…) is untouched.
const BRAND = 'دهانات المستقبل';
const patterns: [RegExp, string][] = [
  [/\|\s*دليل لون\s*$/g, `| دليل ${BRAND}`],
  [/\|\s*لون\s*$/g, `| ${BRAND}`],
  [/^لون\s*\|/g, `${BRAND} |`],
  [/(عن|طريقة|موقع|كتالوج|دليل|فريق|مساحة|خدمات|أعمال) لون(?=[\s،.:؛]|$)/g, `$1 ${BRAND}`],
  [/لون للدهانات/g, `${BRAND} للدهانات`],
  [/(^|[.،؛\n]\s*)لون (?=لأعمال|لخدمات|للدهانات)/g, `$1${BRAND} `],
  [/(^|\s)في لون (?=نراجع|نهتم|نختار|نعتني)/g, `$1في ${BRAND} `],
  [/في لون، نؤمن/g, `في ${BRAND}، نؤمن`],
];
export function cleanBrandText(value: string): string {
  let out = value;
  for (const [re, rep] of patterns) out = out.replace(re, rep);
  return out;
}
export function cleanBrandDeep<T>(value: T): T {
  if (typeof value === 'string') return cleanBrandText(value) as T;
  if (Array.isArray(value)) return value.map(cleanBrandDeep) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, cleanBrandDeep(v)]),
    ) as T;
  }
  return value;
}
