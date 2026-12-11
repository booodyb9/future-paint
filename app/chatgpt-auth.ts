// Compatibility exports for the retained UI; identity comes from verified Supabase sessions.
import {adminUser} from './lib/admin-auth';
import {redirect} from 'next/navigation';
export type ChatGPTUser={userId:string;displayName:string;email:string;fullName:string|null};
export const getChatGPTUser=adminUser;
export async function requireChatGPTUser(_returnTo:string):Promise<ChatGPTUser>{const user=await adminUser();if(!user)redirect('/admin');return user;}
export function chatGPTSignInPath(_returnTo:string){return '/admin'}
export function chatGPTSignOutPath(_returnTo='/'){return '/auth/logout'}
