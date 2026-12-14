import {env} from './backend';
import {authClient} from './supabase-auth';
const wait=(ms:number)=>new Promise<null>(resolve=>setTimeout(()=>resolve(null),ms));
export async function adminUser(){
 const started=Date.now();
 for(let attempt=0;attempt<2;attempt++){
  try{
   const client=await authClient();
   const result=await Promise.race([client.auth.getUser(),wait(8000)]);
   if(!result){console.warn('Admin auth check timed out',{attempt,ms:Date.now()-started});continue;}
   const {data:{user},error}=result;
   const ok=!error&&!!user?.email&&!!user.email_confirmed_at&&user.email.toLowerCase()===env.ADMIN_EMAIL.toLowerCase();
   console.info('Admin auth check',{ok,ms:Date.now()-started,code:error?.code||null});
   if(!ok)return null;
   return {userId:user!.id,email:user!.email!,displayName:user!.email!,fullName:null};
  }catch{console.warn('Admin auth check failed',{attempt,ms:Date.now()-started});}
 }
 return null;
}
export function sameOrigin(request:Request){const origin=request.headers.get('origin');return !!origin&&origin===new URL(request.url).origin;}
