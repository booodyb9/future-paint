import {authClient} from '../../lib/supabase-auth';
import {sameOrigin} from '../../lib/admin-auth';
import {env} from '../../lib/backend';
import {SITE_ORIGIN} from '../../lib/routes';
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'طلب غير مسموح'},{status:403});
 if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'طلب غير صالح'},{status:413});
 const form=await request.formData(),email=String(form.get('email')||'').trim().toLowerCase();
 if(email!==env.ADMIN_EMAIL.toLowerCase())return Response.json({error:'استخدم بريد مالك الموقع'},{status:401});
 const client=await authClient();
 const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:SITE_ORIGIN+'/auth/callback'}});
 return error?Response.json({error:'تعذر إرسال رابط الدخول. انتظر قليلًا ثم جرّب مجددًا.'},{status:429}):Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
