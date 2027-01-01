import {CoreExtra} from '../components/core-extra';
import {pageMetadata,jsonLd,listingSchema,breadcrumb} from '../lib/seo';import {getPage} from '../lib/data';
import {Header,Footer,PageIntro,ArticleCard,CTA} from '../components/public';import {getContent} from '../lib/data';
export const dynamic='force-static';
export const revalidate=3600;
export const generateMetadata=()=>pageMetadata('articles');
export default async function Page(){const page=await getPage('articles');const items=await getContent('articles');return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(listingSchema(page,items))}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(breadcrumb([{name:'الرئيسية',path:'/'},{name:'المقالات',path:'/articles'}]))}}/><Header/><main id="main" className="inner-main"><PageIntro eyebrow="المقالات" title={page?.data.heading||page?.title||"دهانات المستقبل"} description={page?.data.summary}/><div className="section card-grid">{items.map(r=><ArticleCard item={r} key={r.id}/>)}</div><CoreExtra page={page}/><CTA/></main><Footer/></>}
