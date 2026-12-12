import type {CookieOptions} from '@supabase/ssr';
type Write={name:string;value:string;options:CookieOptions};
// A rejected email request must not replace the verifier for the last valid link.
export function cookieWriteBuffer(){
 let writes:Write[]=[];
 return {
  setAll(values:Write[]){writes.push(...values);},
  commit(write:(item:Write)=>void){for(const item of writes)write(item);writes=[];},
  discard(){writes=[];},
 };
}
