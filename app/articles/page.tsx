import {CoreExtra} from '../components/core-extra';
import {pageMetadata,jsonLd,listingSchema} from '../lib/seo';import {getPage} from '../lib/data';
import {Header,Footer,PageIntro,ArticleCard,CTA} from '../components/public';import {getContent} from '../lib/data';
export const generateMetadata=()=>pageMetadata('articles');
export default async function Page(){const page=await getPage('articles');const items=await getContent('articles');return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(listingSchema(page,items))}}/><Header/><main id="main" className="inner-main"><PageIntro eyebrow="المقالات" title={page?.data.heading||page?.title||"دهانات المستقبل"} description={page?.data.summary}/><div className="section card-grid">{items.map(r=><ArticleCard item={r} key={r.id}/>)}</div><CoreExtra page={page}/><CTA/></main><Footer/></>}
