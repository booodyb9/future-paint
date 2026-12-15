import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdminSession,verifyAdminSession} from '../app/lib/admin-session.ts';
test('signed admin session verifies for the admin email',()=>{
 const v=createAdminSession('uid-1','BooodyB9@gmail.com','test-secret',1000000);
 assert.equal(verifyAdminSession(v,'test-secret','booodyb9@gmail.com',1000000)?.sub,'uid-1');
});
test('tampered, wrong-secret, wrong-email and expired sessions are rejected',()=>{
 const v=createAdminSession('uid-1','booodyb9@gmail.com','test-secret',1000000);
 assert.equal(verifyAdminSession(v+'x','test-secret','booodyb9@gmail.com',1000000),null);
 assert.equal(verifyAdminSession(v,'other-secret','booodyb9@gmail.com',1000000),null);
 assert.equal(verifyAdminSession(v,'test-secret','someone@example.com',1000000),null);
 assert.equal(verifyAdminSession(v,'test-secret','booodyb9@gmail.com',1000000+8*24*60*60*1000),null);
 assert.equal(verifyAdminSession(undefined,'test-secret','booodyb9@gmail.com'),null);
});
import {adminSessionCookieOptions} from '../app/lib/admin-session.ts';
import {callbackFailure} from '../app/lib/login-errors.ts';
test('session cookie attributes survive a top-level redirect',()=>{
 const o=adminSessionCookieOptions();
 assert.equal(o.path,'/');assert.equal(o.httpOnly,true);assert.equal(o.secure,true);assert.equal(o.sameSite,'lax');assert.ok(o.maxAge>0);
});
test('login=ok without a session always shows a visible reason',()=>{
 assert.ok(callbackFailure('ok').length>0);
 assert.ok(callbackFailure('invalid').length>0);
});
