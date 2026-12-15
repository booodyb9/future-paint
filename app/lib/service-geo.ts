// GEO/AEO blocks for service pages, derived only from facts already in the
// service's own CMS content: summary, section headings/bodies and sentences
// about cost factors or what to send. Nothing is invented — no prices,
// warranty, duration or ratings are added here.
const firstSentence = (text: string) => {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const match = clean.match(/^[^.؟!]{10,}?[.؟!]/);
  return (match ? match[0] : clean).trim();
};
const isHeading = (p: string) =>
  p.length < 55 && !/[.،؛؟!?]$/.test(p) && !/^\d|^[١٢٣٤٥]/.test(p);

export type GeoRow = {topic: string; detail: string};
export type GeoFaq = {question: string; answer: string};

export function serviceGeo(record: any): {rows: GeoRow[]; faqs: GeoFaq[]} {
  const d = record?.data || {};
  const rows: GeoRow[] = [];
  const seen = new Set<string>();
  const addRow = (topic: string, detail: string) => {
    const t = String(topic || '').trim();
    const body = firstSentence(detail);
    if (!t || body.length < 15 || seen.has(t)) return;
    seen.add(t);
    rows.push({topic: t, detail: body});
  };
  for (const s of d.sections || []) {
    if (s.visible === false) continue;
    addRow(s.title, s.body);
  }
  const lines = String(d.content || '').split('\n').map((l: string) => l.trim()).filter(Boolean);
  lines.forEach((line: string, i: number) => {
    if (isHeading(line) && lines[i + 1]) addRow(line, lines[i + 1]);
  });

  const sentences = String(d.content || '')
    .split(/(?<=[.؟!])\s+/)
    .map((s: string) => s.replace(/\s+/g, ' ').trim())
    .filter((s: string) => s.length > 25);
  const find = (...keys: string[]) =>
    sentences.find((s: string) => keys.some(k => s.includes(k)));

  const faqs: GeoFaq[] = [...(Array.isArray(d.faqs)?d.faqs.filter((f:any)=>f&&f.question&&f.answer):[])];
  if (d.summary) {
    faqs.push({question: `ما الذي تشمله خدمة ${record.title}؟`, answer: firstSentence(d.summary)});
  }
  const cost = find('يعتمد عرض السعر', 'تعتمد تكلفة', 'يتأثر', 'عوامل', 'بحسب حالة', 'حسب حالة', 'وفق نطاق', 'حسب نطاق');
  if (cost) {
    faqs.push({question: `كيف يُحدد عرض سعر ${record.title}؟`, answer: cost});
  }
  const send = find('أرسل صور', 'أرسل المدينة', 'أرسل صورة', 'أرسل موقع', 'أرسل تفاصيل', 'أرسل نوع');
  if (send) {
    faqs.push({question: `ما المعلومات المطلوبة لطلب ${record.title}؟`, answer: send});
  }
  const sample = find('عينة فعلية', 'عينة للاعتماد', 'اعتماد العينة');
  if (sample && faqs.length < 6) {
    faqs.push({question: `هل يمكن اعتماد عينة قبل تنفيذ ${record.title}؟`, answer: sample});
  }
  return {rows: rows.slice(0, 10), faqs: faqs.slice(0, 7)};
}

export function faqSchema(faqs: GeoFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {'@type': 'Answer', text: f.answer},
    })),
  };
}
