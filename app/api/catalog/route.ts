export const dynamic='force-dynamic';
import {getContent} from '../../lib/data';
export async function GET(){try{return Response.json((await getContent('catalog')).map(r=>({id:r.slug,category:r.data.category,name:r.title,image:r.data.image,source:r.data.source,attribution:r.data.attribution})),{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({error:'الكتالوج غير متاح مؤقتًا'},{status:503})}}
