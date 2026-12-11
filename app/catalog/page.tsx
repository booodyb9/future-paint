import {CoreExtra} from '../components/core-extra';
import {pageMetadata} from '../lib/seo';import {getPage} from '../lib/data';
import {Header,Footer,PageIntro,CTA} from '../components/public';import {Catalogue} from '../components/interactive';
export const generateMetadata=()=>pageMetadata('catalog');
export default async function Page(){const page=await getPage('catalog');return <><Header/><main id="main" className="inner-main"><PageIntro eyebrow="الكتالوج" title={page?.data.heading||page?.title||"لون"} description={page?.data.summary}/><section className="section" id="catalog"><Catalogue/></section><CoreExtra page={page}/><CTA/></main><Footer/></>}
