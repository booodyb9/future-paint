import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanBrandText} from '../app/lib/brand-clean.ts';
import {serviceGeo} from '../app/lib/service-geo.ts';

test('brand phrases become دهانات المستقبل, colour word untouched', () => {
  assert.equal(cleanBrandText('عن لون للدهانات والتشطيبات'), 'عن دهانات المستقبل للدهانات والتشطيبات');
  assert.equal(cleanBrandText('طريقة لون في اختيار الألوان'), 'طريقة دهانات المستقبل في اختيار الألوان');
  assert.equal(cleanBrandText('جرّب كتالوج لون واطلب عرضًا'), 'جرّب كتالوج دهانات المستقبل واطلب عرضًا');
  assert.equal(cleanBrandText('في لون نراجع حالة الجدران'), 'في دهانات المستقبل نراجع حالة الجدران');
  assert.equal(cleanBrandText('لون لأعمال الدهانات الداخلية'), 'دهانات المستقبل لأعمال الدهانات الداخلية');
  assert.equal(cleanBrandText('اختيار لون الجدار ودرجة اللون'), 'اختيار لون الجدار ودرجة اللون');
  assert.equal(cleanBrandText('تفاصيل بلون السماء'), 'تفاصيل بلون السماء');
});

test('service GEO derives rows and FAQs only from existing content', () => {
  const record = {
    title: 'دهانات داخلية',
    data: {
      summary: 'دهان جدران الشقق والفلل بالرياض مع تجهيز السطح.',
      content: 'اختيار اللون واللمعة\nقد تبدو الدرجة نفسها مختلفة قرب النافذة أو تحت إضاءة دافئة داخل الغرفة.\nيعتمد عرض السعر على تجهيز السطح والخامة والتشطيب ونطاق العمل المتفق عليه.\nأرسل صورًا واضحة لحالة الجدران والمساحة التقريبية لطلب عرض السعر.',
      sections: [],
    },
  };
  const {rows, faqs} = serviceGeo(record);
  assert.ok(rows.some(r => r.topic === 'اختيار اللون واللمعة'));
  assert.equal(faqs.length, 3);
  assert.ok(!JSON.stringify({rows, faqs}).includes('ريال'));
});
