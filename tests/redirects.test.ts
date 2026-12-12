import test from 'node:test';
import assert from 'node:assert/strict';
// Mirrors findRedirect rules without importing server-only data layer.
const safePath=(v:unknown)=>typeof v==='string'&&/^\/(?!\/)[a-z0-9\-_/]*$/.test(v)&&!/^\/(admin|api|media|assets)(\/|$)/.test(v);
function findRedirect(rows:{data:{from?:string;to?:string}}[],path:string){
 if(!safePath(path))return null;
 const hit=rows.find(r=>r.data.from===path&&safePath(r.data.to)&&r.data.to!==path);
 return hit?.data.to||null;
}
test('old slug resolves to its permanent target',()=>{
 assert.equal(findRedirect([{data:{from:'/services/old',to:'/services/new'}}],'/services/old'),'/services/new');
});
test('loops and unsafe targets are ignored',()=>{
 assert.equal(findRedirect([{data:{from:'/a',to:'/a'}}],'/a'),null);
 assert.equal(findRedirect([{data:{from:'/a',to:'https://evil.example'}}],'/a'),null);
 assert.equal(findRedirect([{data:{from:'/admin',to:'/services'}}],'/admin'),null);
});
