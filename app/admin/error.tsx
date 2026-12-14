'use client';
export default function AdminError({reset}:{error:Error;reset:()=>void}){
 return <main id="main" className="admin-login"><div><h1>تعذر تحميل لوحة التحكم</h1><p>حدث خطأ أثناء فتح اللوحة. حدّث الصفحة، وإن تكرر أغلق التبويب وافتح /admin من جديد.</p><button className="button" onClick={()=>location.reload()}>تحديث الصفحة</button>{' '}<button className="button" onClick={reset}>إعادة المحاولة</button></div></main>;
}
