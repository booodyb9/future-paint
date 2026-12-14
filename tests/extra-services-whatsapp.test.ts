import test from 'node:test';
import assert from 'node:assert/strict';
import {extraServices} from '../app/lib/extra-services.ts';
import {waQuoteLink} from '../app/lib/whatsapp.ts';

test('keyword services are complete and unique',()=>{
 assert.equal(extraServices.length,12);
 assert.equal(new Set(extraServices.map(r=>r.slug)).size,12);
 for(const r of extraServices){
  assert.ok(r.title.includes('الرياض'),r.slug);
  assert.ok(r.data.seo_title.includes(r.title));
  assert.ok(r.data.summary.length>40);
  assert.ok(r.data.alt.includes('الرياض'));
  assert.ok(r.data.content.length>900,r.slug+' content');
  assert.ok(r.data.content.includes('يعتمد عرض السعر'),r.slug+' cost faq source');
  assert.ok(r.data.related.length>=4);
  assert.ok(!/ريال|ضمان \d|معاينة مجانية/.test(r.data.content),r.slug+' no invented facts');
 }
});
test('whatsapp quote link uses settings number and service',()=>{
 const link=waQuoteLink('966510233706','معلم دهانات بالرياض');
 assert.ok(link.startsWith('https://wa.me/966510233706?text='));
 assert.ok(decodeURIComponent(link).includes('معلم دهانات بالرياض'));
 assert.equal(waQuoteLink(''),'/contact');
});
