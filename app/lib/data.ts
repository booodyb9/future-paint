import {cache} from 'react';
import {unstable_cache} from 'next/cache';
import {cleanBrandDeep} from './brand-clean';
import {env} from './backend';
import type {ContentRecord} from './seeds';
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
export async function getContent(type:string,all=false){if(all)return readContent(type,true);return cleanBrandDeep(await cached('content-'+type,()=>readContent(type)));}
async function readOne(type:string,slug:string){await ensureSeed();const r=await database().prepare("SELECT * FROM content_records WHERE type=? AND slug=? AND status='published'").bind(type,slug).first();return r?parseRecord(r):null;}
export async function getOne(type:string,slug:string){return cleanBrandDeep(await cached('one-'+type+'-'+slug,()=>readOne(type,slug)));}
export async function getPage(slug:string){return getOne('pages',slug)}
export async function getAdminRecords(type?:string){await ensureSeed();const rows=type?await getContent(type,true):(await database().prepare('SELECT * FROM content_records ORDER BY type,position').all()).results.map(parseRecord);const drafts=(await database().prepare('SELECT * FROM content_drafts').all<any>()).results;return rows.map(r=>{const draft=drafts.find(d=>d.record_id===r.id);return draft?{...r,...JSON.parse(draft.payload),version:r.version,published_status:r.status,has_draft:true,draft_revision:draft.revision}: {...r,published_status:r.status,has_draft:false,draft_revision:0}})}
async function readAllPublished(){await ensureSeed();return (await database().prepare("SELECT * FROM content_records WHERE status='published' ORDER BY type,position").all()).results.map(parseRecord)}
export async function getAllPublished(){return cleanBrandDeep(await cached('all-published',readAllPublished));}
export async function logAction(userId:string,action:string,id:string){await database().prepare('INSERT INTO audit_log(id,user_id,action,entity_id,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),userId,action,id,new Date().toISOString()).run();}
