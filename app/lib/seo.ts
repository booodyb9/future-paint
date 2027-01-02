import type {Metadata} from 'next';import {getSettings,getPage} from './data';import {SITE_ORIGIN,recordPath,canonicalPath} from './routes';import {keywordRole} from './keyword-map';
export const brandName=(s:Record<string,string>)=>String(s.header_brand_name||s.brand_name||'دهانات المستقبل').split('/')[0].trim()||'دهانات المستقبل';
export const unifyBrand=(v:string,s:Record<string,string>)=>String(v||'').replace(/\|\s*لون\s*$/,'| '+brandName(s)).replace(/^لون\s*\|/,brandName(s)+' |');
export async function pageMetadata(slug:string):Promise<Metadata>{const p=await getPage(slug);return recordMetadata(p,slug==='home'?'/':'/'+slug)}
export async function recordMetadata(r:any,path?:string):Promise<Metadata>{const s=await getSettings();if(!r)return {title:'الصفحة غير موجودة',robots:{index:false,follow:false}};path=path||recordPath(r);const d=r.data;const role=keywordRole(path!);let title=role?.title||unifyBrand(d.seo_title||r.title+' | '+brandName(s),s);if(!title.includes(brandName(s)))title=title+' | '+brandName(s);let description=String(role?.description||d.seo_description||d.summary||s.seo_description||'').trim();if(description.length<120)description=(description+' '+brandName(s)+' لدهانات وتشطيبات الجدران في الرياض: اطلب عرض سعر عبر واتساب بصور مساحتك.').trim();if(description.length>165)description=description.slice(0,162).trim()+'…';const canonical=canonicalPath(d.canonical,path!);const image=d.og_image||d.image||s.hero_image;return {title:{absolute:title},description,alternates:{canonical},robots:{index:!d.noindex,follow:true,googleBot:{index:!d.noindex,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},openGraph:{title:role?title:(d.og_title||title),description:role?description:(d.og_description||description),url:canonical,type:r.type==='articles'?'article':'website',locale:'ar_SA',siteName:brandName(s),images:[{url:image,alt:d.alt||r.title}]},twitter:{card:'summary_large_image',title:role?title:(d.og_title||title),description:role?description:(d.og_description||description),images:[image]}}}
export function jsonLd(value:unknown){return JSON.stringify(value).replace(/</g,'\\u003c')}
export function breadcrumb(items:{name:string;path:string}[]){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,item:SITE_ORIGIN+x.path}))}}
export function recordSchema(r:any,s:Record<string,string>){const url=SITE_ORIGIN+recordPath(r),d=r.data,org={'@type':'Organization',name:brandName(s),url:SITE_ORIGIN,logo:{'@type':'ImageObject',url:SITE_ORIGIN+'/favicon.svg'}};const base={'@context':'https://schema.org',name:r.title,url,description:d.seo_description||d.summary,inLanguage:'ar-SA',author:org,publisher:org,...(r.updated_at?{dateModified:r.updated_at}:{}),...(r.created_at?{datePublished:r.created_at}:{})};if(r.type==='services')return {...base,'@type':'Service',serviceType:r.title,...((d.image||s.hero_image)?{image:new URL(d.image||s.hero_image,SITE_ORIGIN).href}:{}),areaServed:areaServedSchema(s.city),provider:{'@id':SITE_ORIGIN+'/#localbusiness'}};if(r.type==='articles')return {...base,'@type':'BlogPosting',headline:r.title,articleBody:[d.content,...(d.sections||[]).filter((section:any)=>section.visible!==false).flatMap((section:any)=>[section.title,section.body])].filter(Boolean).join("\n"),image:new URL(d.image||s.hero_image,SITE_ORIGIN).href,datePublished:d.date||r.created_at,dateModified:r.updated_at,author:org,publisher:org,mainEntityOfPage:url};return {...base,'@type':'WebPage'};}

export function listingSchema(page:any,items:any[]=[],kind='CollectionPage'){const path=page?recordPath(page):'/';return {'@context':'https://schema.org','@type':kind,name:page?.data?.heading||page?.title,description:page?.data?.seo_description||page?.data?.summary,url:SITE_ORIGIN+path,inLanguage:'ar-SA',author:{'@type':'Organization',name:'دهانات المستقبل',url:SITE_ORIGIN},publisher:{'@id':SITE_ORIGIN+'/#localbusiness'},...(page?.updated_at?{dateModified:page.updated_at}:{}),mainEntity:{'@type':'ItemList',itemListElement:items.map((r:any,i:number)=>({'@type':'ListItem',position:i+1,name:r.title,url:SITE_ORIGIN+recordPath(r)}))}}}
export function contactSchema(page:any,s:Record<string,string>){return {'@context':'https://schema.org','@type':'ContactPage',name:page?.data?.heading||page?.title,description:page?.data?.seo_description||page?.data?.summary,url:SITE_ORIGIN+'/contact',inLanguage:'ar-SA',author:{'@type':'Organization',name:brandName(s),url:SITE_ORIGIN},publisher:{'@id':SITE_ORIGIN+'/#localbusiness'},...(page?.updated_at?{dateModified:page.updated_at}:{}),about:{'@type':'Organization',name:brandName(s),url:SITE_ORIGIN,telephone:s.phone?.trim()||undefined,areaServed:areaServedSchema(s.city)}}}

// LocalBusiness/WebSite from confirmed facts only: brand, Riyadh service
// area, phone/WhatsApp from settings, and the published service list.
// No address, hours, ratings or prices are invented.
export function localBusinessSchema(s:Record<string,string>,services:any[]=[]){
 const wa=String(s.whatsapp||'').replace(/\D/g,'');
 return {'@context':'https://schema.org','@type':'LocalBusiness','@id':SITE_ORIGIN+'/#localbusiness',
  name:brandName(s),url:SITE_ORIGIN,description:s.seo_description,inLanguage:'ar-SA',knowsAbout:services.map(r=>r.title),logo:{'@type':'ImageObject',url:SITE_ORIGIN+'/favicon.svg'},...(s.instagram?{sameAs:[s.instagram]}:{}),
  address:{'@type':'PostalAddress',addressLocality:s.city||'الرياض',addressCountry:'SA'},
  areaServed:areaServedSchema(s.city),
  ...(s.phone?.trim()?{telephone:s.phone.trim()}:{}),
  ...(wa?{contactPoint:{'@type':'ContactPoint',contactType:'customer service',telephone:'+'+wa,url:'https://wa.me/'+wa,availableLanguage:'ar'}}:{}),
  ...(s.hero_image?{image:new URL(s.hero_image,SITE_ORIGIN).href}:{}),
  ...(services.length?{hasOfferCatalog:{'@type':'OfferCatalog',name:'خدمات '+brandName(s),itemListElement:services.map(r=>({'@type':'Offer',itemOffered:{'@type':'Service',name:r.title,url:SITE_ORIGIN+recordPath(r)}}))}}:{})};
}
export function webSiteSchema(s:Record<string,string>){
 return {'@context':'https://schema.org','@type':'WebSite','@id':SITE_ORIGIN+'/#website',
  name:brandName(s),url:SITE_ORIGIN,inLanguage:'ar-SA',description:s.seo_description,
  author:{'@type':'Organization',name:brandName(s),url:SITE_ORIGIN},
  publisher:{'@id':SITE_ORIGIN+'/#localbusiness'}};
}

// Service-area facts only: Riyadh and the neighborhoods already named as
// request examples on /areas. No street address is invented; address carries
// locality/country only.
export const RIYADH_NEIGHBORHOODS=['النرجس','الياسمين','حطين','الملقا','العقيق','الروضة','النهضة','اليرموك','قرطبة','العريجاء','لبن','السويدي','الشفا','بدر','العزيزية','العليا','السليمانية','الملز'];
export function areaServedSchema(city?:string){return [{'@type':'City',name:city||'الرياض'},...RIYADH_NEIGHBORHOODS.map(n=>({'@type':'Place',name:'حي '+n+'، '+(city||'الرياض')}))]}
export function faqPageSchema(faqs:{title:string;data:any}[]){return {'@context':'https://schema.org','@type':'FAQPage',inLanguage:'ar-SA',mainEntity:faqs.map(r=>({'@type':'Question',name:r.title,acceptedAnswer:{'@type':'Answer',text:String(r.data.content||'').trim()}}))}}

// Homepage WebPage entity: responsible organization (no invented personal
// author) and the CMS record's real updated_at as dateModified.
export function homePageSchema(home:any,s:Record<string,string>){
 const org={'@type':'Organization',name:brandName(s),url:SITE_ORIGIN,logo:{'@type':'ImageObject',url:SITE_ORIGIN+'/favicon.svg'}};
 return {'@context':'https://schema.org','@type':'WebPage','@id':SITE_ORIGIN+'/#webpage',
  name:home?.data?.seo_title||brandName(s),url:SITE_ORIGIN+'/',inLanguage:'ar-SA',
  description:home?.data?.seo_description||home?.data?.summary||s.seo_description,
  isPartOf:{'@id':SITE_ORIGIN+'/#website'},about:{'@id':SITE_ORIGIN+'/#localbusiness'},mainEntity:{'@id':SITE_ORIGIN+'/#localbusiness'},...((home?.data?.image||s.hero_image)?{primaryImageOfPage:{'@type':'ImageObject',url:new URL(home?.data?.image||s.hero_image,SITE_ORIGIN).href}}:{}),
  author:org,publisher:org,
  ...(home?.created_at?{datePublished:home.created_at}:{}),
  ...(home?.updated_at?{dateModified:home.updated_at}:{}),
  breadcrumb:{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE_ORIGIN+'/'}]}};
}
