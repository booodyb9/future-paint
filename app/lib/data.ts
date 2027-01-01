import {cache} from 'react';
import {unstable_cache} from 'next/cache';
import {cleanBrandDeep} from './brand-clean';
import {env} from './backend';
import type {ContentRecord} from './seeds';
import {extraServices} from './extra-services';
import {extraArticles} from './extra-articles';
import {extraPages,extraFaqs} from './extra-pages';
// Owner-requested keyword services merge into public reads; a CMS service
// with the same slug overrides the built-in one, keeping pages editable.
const extrasByType:Record<string,ContentRecord[]>={services:extraServices,articles:extraArticles,pages:extraPages,faqs:extraFaqs};
function mergeExtras(type:string,rows:ContentRecord[]){const extra=extrasByType[type];if(!extra)return rows;const slugs=new Set(rows.map(r=>r.slug));return [...rows,...extra.filter(r=>!slugs.has(r.slug))];}
// Display-layer image fallback for CMS services published without an image;
// a CMS image always wins. Alt text names the service in Riyadh.
const serviceImageFallback:Record<string,[string,string]>={
 'exterior-painting':['/assets/hero.webp','صالة بجدران زرقاء هادئة ونافذة مقوسة — دهانات خارجية وواجهات بالرياض'],
 'profile-painting':['/assets/service-decorative.webp','ملمس تشطيب جداري عمودي بارز بلون بيج — دهانات بروفايل بالرياض'],
 'roof-waterproofing':['/assets/pearl.webp','ملمس سطح بيج لؤلؤي متموج — عزل أسطح بالرياض'],
 'tank-waterproofing':['/assets/service-colors.webp','عينات ألوان دهانات على طاولة خشبية — عزل خزانات بالرياض'],
};
// Topical internal links for services whose CMS record carries none; a CMS
// related list always wins, except roof<->tank which are always cross-linked.
const serviceRelatedFallback:Record<string,string[]>={
 'exterior-painting':['/services/profile-painting','/services/painting-contractor-riyadh','/services/apartment-villa-painting-riyadh','/prices'],
 'profile-painting':['/services/exterior-painting','/services/decorative-finishes','/articles/profile-or-smooth-facade','/prices'],
 'roof-waterproofing':['/services/tank-waterproofing','/services/exterior-painting','/services/profile-painting','/prices'],
 'tank-waterproofing':['/services/roof-waterproofing','/services/exterior-painting','/prices','/contact'],
};
function withImageFallback(rows:ContentRecord[]){return rows.map(r=>{
 if(r.type!=='services')return r;
 const f=!r.data.image?serviceImageFallback[r.slug]:undefined;
 const extra=extraServices.find(e=>e.slug===r.slug);
 let related:string[]=Array.isArray(r.data.related)&&r.data.related.length?[...r.data.related]:(extra?.data.related||serviceRelatedFallback[r.slug]||[]);
 const pair=r.slug==='roof-waterproofing'?'/services/tank-waterproofing':r.slug==='tank-waterproofing'?'/services/roof-waterproofing':null;
 if(pair&&!related.includes(pair))related=[pair,...related];
 if(!f&&related===r.data.related)return r;
 return {...r,data:{...r.data,...(f?{image:f[0],alt:r.data.alt||f[1]}:{}),related}};
});}
export const contentTypes=['services','projects','articles','faqs','catalog','hero','pages','sections','navigation','areas','redirects'];
export function database(){if(!env.DB)throw new Error('DATABASE_UNAVAILABLE');return env.DB;}
let initialized:Promise<void>|undefined;
export async function ensureSeed(){
 if(!initialized)initialized=(async()=>{const marker=await database().prepare("SELECT value FROM site_settings WHERE key='_future_paints_migrated'").first();if(!marker)throw new Error('DATABASE_NOT_INITIALIZED');})().catch(error=>{initialized=undefined;throw error});
 await initialized;
}
// Public CMS reads are cached (Data Cache) and invalidated immediately on
// publish/settings/delete/unpublish via updateTag(CMS_CACHE_TAG) in the admin
// API, so published content still appears at once. The hourly revalidate is
// only a safety net. Admin reads below stay uncached and uncleaned.
export const CMS_CACHE_TAG='cms-content';
const cached=<T>(key:string,fn:()=>Promise<T>)=>unstable_cache(fn,[key],{tags:[CMS_CACHE_TAG],revalidate:3600})();
export function parseRecord(r:any):ContentRecord{return {...r,data:JSON.parse(r.data)}}
async function readSettings(){await ensureSeed();const {results}=await database().prepare("SELECT key,value FROM site_settings WHERE substr(key,1,1) <> '_'").all<{key:string;value:string}>();return Object.fromEntries(results.map(r=>[r.key,r.value]));}
export const getSettings=cache(async function getSettings(){return cleanBrandDeep(await cached('settings',readSettings));});
export const getSettingsRaw=cache(readSettings);
async function readContent(type:string,all=false){await ensureSeed();const {results}=await database().prepare(`SELECT * FROM content_records WHERE type=? ${all?'':"AND status='published'"} ORDER BY position ASC,created_at DESC`).bind(type).all();return results.map(parseRecord);}
export async function getContent(type:string,all=false){if(all)return readContent(type,true);const rows=cleanBrandDeep(await cached('content-'+type,()=>readContent(type)));return withImageFallback(mergeExtras(type,rows));}
async function readOne(type:string,slug:string){await ensureSeed();const r=await database().prepare("SELECT * FROM content_records WHERE type=? AND slug=? AND status='published'").bind(type,slug).first();return r?parseRecord(r):null;}
export async function getOne(type:string,slug:string){const row=cleanBrandDeep(await cached('one-'+type+'-'+slug,()=>readOne(type,slug)));if(row)return withImageFallback([row])[0];return (extrasByType[type]||[]).find(r=>r.slug===slug)||null;}
export async function getPage(slug:string){return getOne('pages',slug)}
export async function getAdminRecords(type?:string){await ensureSeed();const rows=type?await getContent(type,true):(await database().prepare('SELECT * FROM content_records ORDER BY type,position').all()).results.map(parseRecord);const drafts=(await database().prepare('SELECT * FROM content_drafts').all<any>()).results;return rows.map(r=>{const draft=drafts.find(d=>d.record_id===r.id);return draft?{...r,...JSON.parse(draft.payload),version:r.version,published_status:r.status,has_draft:true,draft_revision:draft.revision}: {...r,published_status:r.status,has_draft:false,draft_revision:0}})}
async function readAllPublished(){await ensureSeed();return (await database().prepare("SELECT * FROM content_records WHERE status='published' ORDER BY type,position").all()).results.map(parseRecord)}
export async function getAllPublished(){const rows=cleanBrandDeep(await cached('all-published',readAllPublished));const seen=new Set(rows.map(r=>r.type+'/'+r.slug));const extra=Object.values(extrasByType).flat().filter(r=>!seen.has(r.type+'/'+r.slug));return withImageFallback([...rows,...extra]);}
export async function logAction(userId:string,action:string,id:string){await database().prepare('INSERT INTO audit_log(id,user_id,action,entity_id,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),userId,action,id,new Date().toISOString()).run();}
