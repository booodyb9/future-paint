import Link from 'next/link';
import {headers} from 'next/headers';
import {permanentRedirect} from 'next/navigation';
import {redirectTarget} from './lib/redirects';
export default async function NotFound(){
 const path=(await headers()).get('x-pathname');
 if(path){const to=await redirectTarget(path);if(to)permanentRedirect(to);}
 return <main id="main" className="not-found"><span className="wordmark">دهانات المستقبل</span><h1>هذه الصفحة ليست هنا.</h1><p>قد يكون الرابط تغير أو أن المحتوى لم يُنشر بعد.</p><Link href="/" className="button">العودة للرئيسية</Link></main>
}
