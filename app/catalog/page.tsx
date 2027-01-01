import {CoreExtra} from '../components/core-extra';import {PageDepth} from '../components/page-depth';
import {pageMetadata,jsonLd,listingSchema,breadcrumb} from '../lib/seo';import {getPage,getSettings,getContent} from '../lib/data';
import {Header,Footer,PageIntro,CTA} from '../components/public';import {Catalogue} from '../components/interactive';
export const dynamic='force-static';
export const revalidate=3600;
export const generateMetadata=()=>pageMetadata('catalog');
export default async function Page(){const page=await getPage('catalog');const items=await getContent('services');const s=await getSettings();return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(listingSchema(page,items))}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(breadcrumb([{name:'الرئيسية',path:'/'},{name:'الكتالوج',path:'/catalog'}]))}}/><Header/><main id="main" className="inner-main"><PageIntro eyebrow="الكتالوج" title={page?.data.heading||page?.title||"دهانات المستقبل"} description={page?.data.summary}/><section className="section" id="catalog"><Catalogue whatsapp={s.whatsapp}/></section><CoreExtra page={page}/><PageDepth slug="catalog"/><CTA/></main><Footer/></>}
