export const revalidate=3600;
import {getAllPublished,getSettings} from '../lib/data';
import {SITE_ORIGIN,recordPath,canonicalPath} from '../lib/routes';
const esc=(v:string)=>v.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!));
export async function GET(){
 const [records,settings]=await Promise.all([getAllPublished(),getSettings()]);
 const redirects=new Set(records.filter(r=>r.type==='redirects').map(r=>r.data.from));
 const seen=new Set<string>();
 const urls=records.flatMap(r=>{
  const path=recordPath(r);
  if(!path||r.data.noindex||redirects.has(path)||canonicalPath(r.data.canonical,path)!==SITE_ORIGIN+path||seen.has(path))return [];
  seen.add(path);
  const stamp=Date.parse(r.updated_at);
  const lastmod=Number.isFinite(stamp)?`<lastmod>${new Date(stamp).toISOString()}</lastmod>`:'';
  let image='';
  const sectionImage=(r.data.sections||[]).find((s:any)=>s?.image)?.image;
  const imgSrc=r.data.image||r.data.og_image||sectionImage||(Array.isArray(r.data.gallery)?r.data.gallery[0]:undefined)||settings.hero_image||'/assets/hero.webp';
  const imgTitle=r.data.alt||r.title;
  try{const u=new URL(imgSrc,SITE_ORIGIN);if(imgSrc&&['https:','http:'].includes(u.protocol))image=`<image:image><image:loc>${esc(u.href)}</image:loc>${imgTitle?`<image:title>${esc(imgTitle)}</image:title>`:''}</image:image>`;}catch{}
  return [`<url><loc>${esc(SITE_ORIGIN+path)}</loc>${lastmod}${image}</url>`];
 }).join('');
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'}});
}
