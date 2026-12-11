import {CoreExtra} from '../components/core-extra';
import {pageMetadata} from '../lib/seo';import {getPage} from '../lib/data';
import {Header,Footer,PageIntro,ServiceCard,CTA} from '../components/public';import {getContent} from '../lib/data';
export const generateMetadata=()=>pageMetadata('services');
export default async function Page(){const page=await getPage('services');const items=await getContent('services');return <><Header/><main id="main" className="inner-main"><PageIntro eyebrow="خدماتنا" title={page?.data.heading||page?.title||"لون"} description={page?.data.summary}/><div className="section card-grid">{items.map(r=><ServiceCard item={r} key={r.id}/>)}</div><CoreExtra page={page}/><CTA/></main><Footer/></>}
