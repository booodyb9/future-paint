import {cookies} from 'next/headers';
import {env} from './backend';
import {authClient} from './supabase-auth';
import {ADMIN_SESSION_COOKIE,verifyAdminSession} from './admin-session';
export function adminSessionSecret(){return process.env.SUPABASE_SECRET_KEY||process.env.SEO_AI_ENCRYPTION_KEY;}
const wait=(ms:number)=>new Promise<null>(resolve=>setTimeout(()=>resolve(null),ms));
export async function adminUser(){
 const started=Date.now();
 // Primary: our signed session cookie, issued only after Supabase verified
 // the owner's password. It cannot be chunked away or refreshed away.
 try{
  const store=await cookies();
  const session=verifyAdminSession(store.get(ADMIN_SESSION_COOKIE)?.value,adminSessionSecret(),env.ADMIN_EMAIL);
  if(session){console.info('Admin auth check',{ok:true,via:'signed-cookie',ms:Date.now()-started});return {userId:session.sub,email:session.email,displayName:session.email,fullName:null};}
  const names=store.getAll().map(c=>c.name);
  console.info('Admin auth check',{ok:false,via:'signed-cookie-missing',ms:Date.now()-started,cookies:names.filter(n=>n.startsWith('sb-')||n.startsWith('fp-'))});
 }catch{console.warn('Admin signed-cookie check failed',{ms:Date.now()-started});}
 // Fallback: a live Supabase session (email-link flow before this cookie
 // existed). Bounded so a slow auth service never hangs the panel.
 for(let attempt=0;attempt<2;attempt++){
  try{
   const client=await authClient();
   const result=await Promise.race([client.auth.getUser(),wait(8000)]);
   if(!result){console.warn('Admin auth check timed out',{attempt,ms:Date.now()-started});continue;}
   const {data:{user},error}=result;
   const ok=!error&&!!user?.email&&!!user.email_confirmed_at&&user.email.toLowerCase()===env.ADMIN_EMAIL.toLowerCase();
   console.info('Admin auth check',{ok,via:'supabase',ms:Date.now()-started,code:error?.code||null});
   if(!ok)return null;
   return {userId:user!.id,email:user!.email!,displayName:user!.email!,fullName:null};
  }catch{console.warn('Admin auth check failed',{attempt,ms:Date.now()-started});}
 }
 return null;
}
export function sameOrigin(request:Request){const origin=request.headers.get('origin');return !!origin&&origin===new URL(request.url).origin;}
