import type {Metadata} from 'next';
import './globals.css';
import {getSettings} from './lib/data';
import {brandName,unifyBrand} from './lib/seo';
import {SITE_ORIGIN} from './lib/routes';
import LiveContent from './components/live-content';
// Public pages are ISR-cached on the CDN; CMS publish invalidates immediately
// (updateTag + revalidatePath in the admin API) and Realtime refreshes open pages.
export const revalidate=3600;
// No force-static here: it poisoned /admin, whose page then rendered with
// empty searchParams and no cookies despite its own force-dynamic, so the
// signed session cookie and ?login=ok never reached the page and sign-in
// bounced silently. Public ISR comes from revalidate above; admin/auth
// segments declare force-dynamic themselves.
const baseMetadata:Metadata={icons:{icon:[{url:'/favicon.svg',type:'image/svg+xml'}]},metadataBase:new URL(SITE_ORIGIN),title:{default:'دهانات المستقبل | دهانات داخلية وتشطيبات',template:'%s | دهانات المستقبل'},description:'دهانات داخلية وتشطيبات زخرفية في الرياض. جرّب كتالوج الألوان والرخام والاستيكو والخشب، واختر إحساس مساحتك.',openGraph:{locale:'ar_SA',type:'website',images:['/assets/hero.webp']}};
export async function generateMetadata():Promise<Metadata>{const s=await getSettings();return {...baseMetadata,authors:[{name:brandName(s),url:SITE_ORIGIN+'/about'}],creator:brandName(s),publisher:brandName(s),title:{default:unifyBrand(s.seo_title,s),template:'%s | '+brandName(s)},description:s.seo_description,verification:{google:s.google_verification||'x0FxwwQQWMCfjrYrlxeLe_OKzM4Eek2WZTCktWGlxXo'},openGraph:{...baseMetadata.openGraph,siteName:brandName(s),title:unifyBrand(s.seo_title,s),description:s.seo_description,images:[s.hero_image||'/assets/hero.webp']}}}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar-SA" dir="rtl"><head><link rel="preload" href="/assets/type/NotoNaskhArabic-Bold.ttf" as="font" type="font/ttf" crossOrigin="anonymous"/></head><body><a className="skip-link" href="#main">انتقل إلى المحتوى</a>{children}<LiveContent/></body></html>}
