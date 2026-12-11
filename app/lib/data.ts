import {upgradeRiyadhGuides} from './riyadh-guides';
import {env} from 'cloudflare:workers';
import {upgradeExteriorContent} from './exterior-content';
import {upgradeSeo} from './seo-upgrade';
import {upgradeCompetitorKeywords} from './competitor-keywords';
import {seedContent,defaultSettings,type ContentRecord} from './seeds';
import {addedRecords,enhancedRecords,extraSettings} from './content-v2';
export const contentTypes=['services','projects','articles','faqs','catalog','hero','pages','sections','navigation','areas','redirects'];
export function database(){if(!env.DB)throw new Error('DATABASE_UNAVAILABLE');return env.DB;}
let seeding:Promise<void>|undefined;
export async function ensureSeed(){if(!seeding)seeding=(async()=>{const db=database(),now=new Date().toISOString();const found=await db.prepare("SELECT value FROM site_settings WHERE key='_seed_version'").first();if(!found){const statements=Object.entries(defaultSettings).map(([k,v])=>db.prepare('INSERT OR IGNORE INTO site_settings(key,value,updated_at) VALUES(?,?,?)').bind(k,v,now));for(const r of seedContent)statements.push(insert(r));statements.push(db.prepare("INSERT OR IGNORE INTO site_settings(key,value,updated_at) VALUES('_seed_version','1',?)").bind(now));await batches(statements);}
const upgraded=await db.prepare("SELECT value FROM site_settings WHERE key='_content_v2'").first();if(!upgraded){const statements=Object.entries(extraSettings).map(([k,v])=>db.prepare('INSERT OR IGNORE INTO site_settings(key,value,updated_at) VALUES(?,?,?)').bind(k,v,now));for(const r of addedRecords)statements.push(insert(r));for(const r of enhancedRecords)statements.push(db.prepare('UPDATE content_records SET data=?,updated_at=?,version=version+1 WHERE id=? AND version=1 AND NOT EXISTS(SELECT 1 FROM content_drafts WHERE record_id=?)').bind(JSON.stringify(r.data),now,r.id,r.id));await batches(statements);await db.prepare("INSERT OR IGNORE INTO site_settings(key,value,updated_at) VALUES('_content_v2','1',?)").bind(now).run();}
await upgradeSeo(db,now);
await upgradeCompetitorKeywords(db,now);
await upgradeExteriorContent(db,now);
await upgradeRiyadhGuides(db,now);
})().catch(e=>{seeding=undefined;throw e});await seeding;}
function insert(r:ContentRecord){const stamp=new Date().toISOString();return database().prepare('INSERT OR IGNORE INTO content_records(id,type,title,slug,status,data,position,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(r.id,r.type,r.title,r.slug,r.status,JSON.stringify(r.data),r.position,r.version,stamp,stamp)}
async function batches(statements:D1PreparedStatement[]){for(let i=0;i<statements.length;i+=20)await database().batch(statements.slice(i,i+20))}
export function parseRecord(r:any):ContentRecord{return {...r,data:JSON.parse(r.data)}}
export async function getSettings(){await ensureSeed();const {results}=await database().prepare("SELECT key,value FROM site_settings WHERE substr(key,1,1) <> '_'").all<{key:string;value:string}>();return Object.fromEntries(results.map(r=>[r.key,r.value]));}
export async function getContent(type:string,all=false){await ensureSeed();const {results}=await database().prepare(`SELECT * FROM content_records WHERE type=? ${all?'':"AND status='published'"} ORDER BY position ASC,created_at DESC`).bind(type).all();return results.map(parseRecord);}
export async function getOne(type:string,slug:string){await ensureSeed();const r=await database().prepare("SELECT * FROM content_records WHERE type=? AND slug=? AND status='published'").bind(type,slug).first();return r?parseRecord(r):null;}
export async function getPage(slug:string){return getOne('pages',slug)}
export async function getAdminRecords(type?:string){await ensureSeed();const rows=type?await getContent(type,true):(await database().prepare('SELECT * FROM content_records ORDER BY type,position').all()).results.map(parseRecord);const drafts=(await database().prepare('SELECT * FROM content_drafts').all<any>()).results;return rows.map(r=>{const draft=drafts.find(d=>d.record_id===r.id);return draft?{...r,...JSON.parse(draft.payload),version:r.version,published_status:r.status,has_draft:true,draft_revision:draft.revision}: {...r,published_status:r.status,has_draft:false,draft_revision:0}})}
export async function getAllPublished(){await ensureSeed();return (await database().prepare("SELECT * FROM content_records WHERE status='published' ORDER BY type,position").all()).results.map(parseRecord)}
export async function logAction(userId:string,action:string,id:string){await database().prepare('INSERT INTO audit_log(id,user_id,action,entity_id,created_at) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),userId,action,id,new Date().toISOString()).run();}
