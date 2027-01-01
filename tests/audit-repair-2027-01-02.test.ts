import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanBrandText} from '../app/lib/brand-clean.ts';
import {canonicalPath, SITE_ORIGIN} from '../app/lib/routes.ts';

test('about brand leftover في لون، نؤمن becomes دهانات المستقبل', () => {
  assert.equal(
    cleanBrandText('في لون، نؤمن أن لكل مساحة إحساسًا يستحق أن يظهر.'),
    'في دهانات المستقبل، نؤمن أن لكل مساحة إحساسًا يستحق أن يظهر.',
  );
  assert.equal(cleanBrandText('اختيار لون الجدار'), 'اختيار لون الجدار');
});

test('home canonical keeps trailing slash matching sitemap', () => {
  assert.equal(canonicalPath(undefined, '/'), SITE_ORIGIN + '/');
  assert.equal(canonicalPath(SITE_ORIGIN, '/'), SITE_ORIGIN + '/');
  assert.equal(canonicalPath('/', '/'), SITE_ORIGIN + '/');
  assert.equal(canonicalPath(undefined, '/services'), SITE_ORIGIN + '/services');
});
