import {getContent} from './data';
import {safePath} from './routes';
export function findRedirect(rows:{data:{from?:string;to?:string}}[],path:string):string|null{
 if(!safePath(path))return null;
 const hit=rows.find(r=>r.data.from===path&&safePath(r.data.to)&&r.data.to!==path);
 return hit?.data.to||null;
}
export async function redirectTarget(path:string):Promise<string|null>{
 try{return findRedirect(await getContent('redirects'),path)}catch{return null}
}
