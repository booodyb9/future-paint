import {adminUser,sameOrigin} from '../../lib/admin-auth';
import {authClient} from '../../lib/supabase-auth';
export async function POST(request:Request){
 if(!sameOrigin(request))return Response.json({error:'طلب غير مسموح'},{status:403});
 if(!await adminUser())return Response.json({error:'سجّل الدخول من رابط التأكيد أولًا.'},{status:401});
 if(Number(request.headers.get('content-length')||0)>4096)return Response.json({error:'طلب غير صالح'},{status:413});
 const form=await request.formData(),password=String(form.get('password')||''),confirmation=String(form.get('confirmation')||'');
 if(password.length<12||password.length>128||password!==confirmation)return Response.json({error:'استخدم كلمة مرور من 12 إلى 128 حرفًا، وتأكد من تطابق التأكيد.'},{status:400});
 const client=await authClient();
 const {error}=await client.auth.updateUser({password});
 if(error)return Response.json({error:error.code==='same_password'?'اختر كلمة مرور مختلفة عن الحالية.':'تعذر حفظ كلمة المرور. قد يلزم تأكيد دخول حديث من البريد.'},{status:400,headers:{'Cache-Control':'private, no-store'}});
 return Response.json({ok:true},{headers:{'Cache-Control':'private, no-store'}});
}
