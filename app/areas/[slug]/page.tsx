import {Detail} from '../../components/detail';import {getOne} from '../../lib/data';import {recordMetadata} from '../../lib/seo';export const dynamic='force-static';
export const revalidate=3600;
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){return recordMetadata(await getOne('areas',(await params).slug))}export default async function Page({params}:{params:Promise<{slug:string}>}){return <Detail type="areas" slug={(await params).slug} label="نطاق الخدمة"/>}
