import {StandardPage} from '../components/page-body';import {pageMetadata} from '../lib/seo';import {notFound} from 'next/navigation';
export const dynamic='force-static';
export const revalidate=3600;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){return pageMetadata((await params).slug)}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(slug==='home')notFound();return <StandardPage slug={slug}/>}
