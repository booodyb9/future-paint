import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cookieWriteBuffer} from '../app/lib/auth-cookie-buffer.ts';
test('a failed resend preserves the verifier of the last valid email',()=>{
 const cookies=new Map([['pkce','last-valid-link']]);const pending=cookieWriteBuffer();
 pending.setAll([{name:'pkce',value:'rejected-send',options:{}}]);
 assert.equal(cookies.get('pkce'),'last-valid-link');
 pending.discard();pending.commit(({name,value})=>cookies.set(name,value));
 assert.equal(cookies.get('pkce'),'last-valid-link');
});
test('a successful send commits cookie chunks and clears the buffer',()=>{
 const saved:string[]=[];const pending=cookieWriteBuffer();
 pending.setAll([{name:'pkce.0',value:'first',options:{path:'/'}},{name:'pkce.1',value:'second',options:{path:'/'}}]);
 pending.commit(v=>saved.push(v.name));pending.commit(v=>saved.push(v.name));
 assert.deepEqual(saved,['pkce.0','pkce.1']);
});
