'use client';
export default function ErrorPage({reset}:{reset:()=>void}){return <main id="main" className="not-found"><span className="wordmark">دهانات المستقبل</span><h1>تعذر تحميل الصفحة الآن.</h1><p>حدث خطأ مؤقت. جرّب مرة أخرى.</p><button className="button" onClick={reset}>إعادة المحاولة</button></main>}
