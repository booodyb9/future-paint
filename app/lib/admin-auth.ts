import {env} from './backend';
import {authClient} from './supabase-auth';
export async function adminUser(){
 const client=await authClient();const {data:{user},error}=await client.auth.getUser();
 if(error||!user?.email||!user.email_confirmed_at||user.email.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase())return null;
 return {userId:user.id,email:user.email,displayName:user.email,fullName:null};
}
export function sameOrigin(request:Request){const origin=request.headers.get('origin');return !!origin&&origin===new URL(request.url).origin;}
