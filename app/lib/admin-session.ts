import {createHmac,timingSafeEqual} from 'node:crypto';
// One small signed httpOnly cookie carries the admin session. Supabase SSR
// session cookies are chunked and, on the owner's phone, sign-in succeeded
// while the following /admin request arrived with no session at all, so the
// panel bounced back to the login form silently. This cookie is issued only
// after Supabase verifies the password and the admin email, and is verified
// server-side on every admin request.
export const ADMIN_SESSION_COOKIE='fp-admin-session';
export const ADMIN_SESSION_MAX_AGE=7*24*60*60;
type Payload={sub:string;email:string;exp:number};
const b64=(s:string)=>Buffer.from(s,'utf8').toString('base64url');
const sign=(payload:string,secret:string)=>createHmac('sha256',secret).update(payload).digest('base64url');
export function createAdminSession(userId:string,email:string,secret:string,now=Date.now()){
 const payload=b64(JSON.stringify({sub:userId,email:email.toLowerCase(),exp:Math.floor(now/1000)+ADMIN_SESSION_MAX_AGE} satisfies Payload));
 return payload+'.'+sign(payload,secret);
}
export function verifyAdminSession(value:string|undefined,secret:string|undefined,adminEmail:string,now=Date.now()):Payload|null{
 if(!value||!secret)return null;
 const [payload,signature]=value.split('.');
 if(!payload||!signature)return null;
 const expected=sign(payload,secret);
 const a=Buffer.from(signature),b=Buffer.from(expected);
 if(a.length!==b.length||!timingSafeEqual(a,b))return null;
 try{
  const data=JSON.parse(Buffer.from(payload,'base64url').toString('utf8')) as Payload;
  if(!data.sub||data.email!==adminEmail.toLowerCase()||data.exp<=Math.floor(now/1000))return null;
  return data;
 }catch{return null}
}
export function adminSessionCookieOptions(maxAge=ADMIN_SESSION_MAX_AGE){
 return {httpOnly:true,secure:true,sameSite:'lax' as const,path:'/',maxAge};
}
