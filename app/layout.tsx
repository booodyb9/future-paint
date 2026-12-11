import type {Metadata} from 'next';
import './globals.css';
import {getSettings} from './lib/data';
import {SITE_ORIGIN} from './lib/routes';
export const dynamic='force-dynamic';
const baseMetadata:Metadata={icons:{icon:'/favicon.svg'},metadataBase:new URL(SITE_ORIGIN),title:{default:'لون | دهانات داخلية وتشطيبات',template:'%s | لون'},description:'دهانات داخلية وتشطيبات زخرفية في الرياض. جرّب كتالوج الألوان والرخام والاستيكو والخشب، واختر إحساس مساحتك.',openGraph:{locale:'ar_SA',type:'website',images:['/assets/hero.webp']}};
export async function generateMetadata():Promise<Metadata>{const s=await getSettings();return {...baseMetadata,title:{default:s.seo_title,template:'%s | '+s.brand_name},description:s.seo_description,verification:s.google_verification?{google:s.google_verification}:undefined,openGraph:{...baseMetadata.openGraph,title:s.seo_title,description:s.seo_description,images:[s.hero_image||'/assets/hero.webp']}}}
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body><a className="skip-link" href="#main">انتقل إلى المحتوى</a>{children}</body></html>}
