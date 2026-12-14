import type {Metadata} from 'next';
import './globals.css';
import {getSettings} from './lib/data';
import {brandName,unifyBrand} from './lib/seo';
import {SITE_ORIGIN} from './lib/routes';
import LiveContent from './components/live-content';
// Rendering stays dynamic (build/preview have no DB key for prerendering);
// speed comes from the tagged Data Cache in lib/data.ts, invalidated on publish.
export const dynamic='force-dynamic';
const baseMetadata:Metadata={icons:{icon:'/favicon.svg'},metadataBase:new URL(SITE_ORIGIN),title:{default:'دهانات المستقبل | دهانات داخلية وتشطيبات',template:'%s | دهانات المستقبل'},description:'دهانات داخلية وتشطيبات زخرفية في الرياض. جرّب كتالوج الألوان والرخام والاستيكو والخشب، واختر إحساس مساحتك.',openGraph:{locale:'ar_SA',type:'website',images:['/assets/hero.webp']}};
export async function generateMetadata():Promise<Metadata>{const s=await getSettings();return {...baseMetadata,title:{default:unifyBrand(s.seo_title,s),template:'%s | '+brandName(s)},description:s.seo_description,verification:s.google_verification?{google:s.google_verification}:undefined,openGraph:{...baseMetadata.openGraph,siteName:brandName(s),title:unifyBrand(s.seo_title,s),description:s.seo_description,images:[s.hero_image||'/assets/hero.webp']}}}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><a className="skip-link" href="#main">انتقل إلى المحتوى</a>{children}<LiveContent/></body></html>}
