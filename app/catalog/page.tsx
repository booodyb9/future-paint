import {CoreExtra} from '../components/core-extra';import {PageDepth} from '../components/page-depth';
import {pageMetadata,jsonLd,listingSchema} from '../lib/seo';import {getPage} from '../lib/data';
import {Header,Footer,PageIntro,CTA} from '../components/public';import {Catalogue} from '../components/interactive';
export const generateMetadata=()=>pageMetadata('catalog');
export default async function Page(){const page=await getPage('catalog');return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(listingSchema(page))}}/><Header/><main id="main" className="inner-main"><PageIntro eyebrow="الكتالوج" title={page?.data.heading||page?.title||"دهانات المستقبل"} description={page?.data.summary}/><section className="section" id="catalog"><Catalogue/></section><CoreExtra page={page}/><PageDepth slug="catalog"/><CTA/></main><Footer/></>}
