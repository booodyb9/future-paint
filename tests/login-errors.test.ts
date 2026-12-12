import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loginFailure,callbackFailure} from '../app/lib/login-errors.ts';
test('email provider quota is distinguished from a short resend cooldown',()=>{
 const quota=loginFailure({code:'over_email_send_rate_limit',status:429,message:'email rate limit exceeded'});
 assert.equal(quota.status,429);assert.match(quota.error,/حد Supabase/);
 const cooldown=loginFailure({code:'over_email_send_rate_limit',status:429,message:'For security purposes, you can only request this after 19 seconds.'});
 assert.equal(cooldown.retryAfter,19);assert.match(cooldown.error,/19/);
});
test('an outage is not falsely reported as rate limiting, and does not leak upstream secrets',()=>{
 const result=loginFailure({status:500,message:'private upstream diagnostic'});
 assert.equal(result.status,503);assert.equal(result.retryAfter,0);assert.doesNotMatch(result.error,/private/);
});
test('callback failure makes browser mismatch and expired links actionable',()=>{
 assert.match(callbackFailure('browser'),/Chrome/);
 assert.match(callbackFailure('expired'),/مرة واحدة/);
 assert.match(callbackFailure('account'),/صلاحية/);
 assert.equal(callbackFailure(), '');
});
