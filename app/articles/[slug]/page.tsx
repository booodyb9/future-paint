import {Detail} from '../../components/detail';import {getOne} from '../../lib/data';import {recordMetadata} from '../../lib/seo';
export const dynamic='force-static';
export const revalidate=3600;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){return recordMetadata(await getOne('articles',(await params).slug))}
export default async function Page({params}:{params:Promise<{slug:string}>}){return <Detail type="articles" slug={(await params).slug} label="المقالات"/>}
