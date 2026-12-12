import {redirect} from 'next/navigation';
import Link from 'next/link';
import {adminUser} from '../../lib/admin-auth';
import PasswordForm from './password-form';
export const dynamic='force-dynamic';
export const metadata={title:'تعيين كلمة مرور الإدارة',robots:{index:false,follow:false}};
export default async function PasswordPage(){
 if(!await adminUser())redirect('/admin');
 return <main id="main" className="admin-login"><Link href="/" className="wordmark">دهانات المستقبل</Link><div><h1>كلمة مرور لوحة التحكم</h1><p>اختر كلمة مرور خاصة بالموقع. ستدخل بها لاحقًا دون انتظار رسائل البريد.</p><PasswordForm/></div></main>;
}
