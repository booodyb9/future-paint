import {adminUser} from '../lib/admin-auth';import Admin from './studio';import Link from 'next/link';import LoginForm from './login-form';import {LockKeyhole} from 'lucide-react';
export const dynamic='force-dynamic';
export const metadata={title:'لوحة الإدارة',robots:{index:false,follow:false}};
export default async function Page(){const user=await adminUser();if(!user)return <main id="main" className="admin-login"><Link href="/" className="wordmark">لون</Link><div><LockKeyhole size={32}/><h1>مساحة إدارة دهانات المستقبل</h1><p>سجّل الدخول بحساب إدارة الموقع لتعديل المحتوى والصور وطلبات العملاء.</p><LoginForm/><Link className="text-link" href="/">العودة للموقع</Link></div></main>;return <Admin name={user.displayName}/>}
