export const dynamic='force-dynamic';
import {getAllPublished,getSettings} from '../lib/data';
import {SITE_ORIGIN,recordPath,canonicalPath} from '../lib/routes';

const clean=(v:unknown)=>String(v||'').replace(/[\[\]\r\n]+/g,' ').replace(/\s+/g,' ').trim();
const groups:[string,string][]=[
 ['pages','الصفحات الرئيسية'],
 ['services','الخدمات'],
 ['articles','المقالات والأدلة'],
 ['areas','مناطق الخدمة'],
 ['projects','معرض الأعمال'],
];

export async function GET(){
 const [records,settings]=await Promise.all([getAllPublished(),getSettings()]);
 const redirects=new Set(records.filter(r=>r.type==='redirects').map(r=>r.data.from));
 const seen=new Set<string>();
 const indexable=records.filter(r=>{
  const path=recordPath(r);
  if(!path||r.data.noindex||redirects.has(path)||canonicalPath(r.data.canonical,path)!==SITE_ORIGIN+path||seen.has(path))return false;
  seen.add(path);
  return true;
 });
 const name=clean(String(settings.header_brand_name||settings.brand_name||'').split('/')[0])||'دهانات المستقبل';
 const description=clean(settings.seo_description);
 const lines=[`# ${name}`,''];
 if(description)lines.push(`> ${description}`,'');
 const facts=[
  settings.city?`- المدينة: ${clean(settings.city)}`:'',
  settings.phone?`- الهاتف: ${clean(settings.phone)}`:'',
  settings.whatsapp?`- واتساب: https://wa.me/${String(settings.whatsapp).replace(/\D/g,'')}`:'',
  `- الموقع: ${SITE_ORIGIN}`,
  `- خريطة الموقع: ${SITE_ORIGIN}/sitemap.xml`,
 ].filter(Boolean);
 lines.push(...facts,'');
 for(const [type,label] of groups){
  const items=indexable.filter(r=>r.type===type);
  if(!items.length)continue;
  lines.push(`## ${label}`,'');
  for(const r of items){
   const summary=clean(r.data.seo_description||r.data.summary);
   lines.push(`- [${clean(r.data.heading||r.title)}](${SITE_ORIGIN+recordPath(r)})${summary?`: ${summary}`:''}`);
  }
  lines.push('');
 }
 return new Response(lines.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=0, s-maxage=60, stale-while-revalidate=300'}});
}
