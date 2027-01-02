// One primary page per keyword; supporting pages use a distinct sub-phrasing
// in title/H1/description and link descriptively to the primary page.
// No page is deleted, merged, or moved; URLs stay exactly as published.
export type KeywordRole={title?:string;heading?:string;description?:string;primaryPath?:string;primaryLabel?:string};
export const KEYWORD_PRIMARY:Record<string,string>={
 'دهانات بالرياض':'/',
 'دهانات داخلية بالرياض':'/services/interior-painting',
 'دهان شقق وفلل بالرياض':'/services/apartment-villa-painting-riyadh',
 'معلم دهانات بالرياض':'/services/painter-riyadh',
 'مقاول دهانات بالرياض':'/services/painting-contractor-riyadh',
 'تشطيبات ديكورية بالرياض':'/services/decorative-finishes',
 'استيكو بالرياض':'/services/venetian-stucco',
 'بديل الرخام بالرياض':'/services/marble-alternative-riyadh',
 'دهانات خارجية بالرياض':'/services/exterior-painting',
 'عزل مائي بالرياض':'/services/roof-waterproofing',
 'تجهيز الجدران قبل الدهان بالرياض':'/services/wall-preparation',
 'أسعار الدهانات بالرياض':'/prices',
};
export const KEYWORD_ROLE:Record<string,KeywordRole>={
 '/':{title:'دهانات بالرياض وديكورات جدران | دهانات المستقبل',heading:'دهانات وتشطيبات جدران في الرياض'},
 '/services':{title:'دليل خدمات الدهان والتشطيبات في الرياض | دهانات المستقبل',heading:'دليل خدمات الدهان في الرياض',description:'دليل خدمات دهانات المستقبل في الرياض: اختر الخدمة المناسبة من صفحتها الأساسية، من الدهان الداخلي والواجهات إلى الاستيكو والعزل، ثم اطلب معاينة وعرض سعر.'},
 '/contact':{title:'طلب معاينة وعرض سعر للدهان في الرياض | دهانات المستقبل'},
 '/process':{title:'خطوات تنفيذ الدهان وتجهيز الجدران | دهانات المستقبل'},
 '/articles':{title:'دليل البوية والدهانات في الرياض | دهانات المستقبل'},
 '/areas':{title:'مناطق خدمة الدهانات في أحياء الرياض | دهانات المستقبل'},
 '/services/interior-painting':{title:'دهانات داخلية بالرياض للجدران والأسقف | دهانات المستقبل',heading:'دهانات داخلية بالرياض',primaryPath:'/services/apartment-villa-painting-riyadh',primaryLabel:'دهان شقق وفلل بالرياض'},
 '/services/decorative-finishes':{title:'تشطيبات ديكورية للجدران في الرياض | دهانات المستقبل',heading:'تشطيبات ديكورية للجدران بالرياض',primaryPath:'/services/venetian-stucco',primaryLabel:'استيكو للجدران في الرياض'},
 '/services/interior-decor-riyadh':{title:'ديكور جدران داخلي بالرياض | دهانات المستقبل',heading:'ديكور جدران داخلي بالرياض',primaryPath:'/services/decorative-finishes',primaryLabel:'تشطيبات ديكورية للجدران في الرياض'},
 '/services/painting-works-riyadh':{title:'تنفيذ أعمال الدهان للجدران والأسقف بالرياض | دهانات المستقبل',heading:'تنفيذ أعمال الدهان بالرياض',primaryPath:'/services/painter-riyadh',primaryLabel:'معلم دهانات بالرياض'},
 '/services/painting-contractor-riyadh':{primaryPath:'/services/painter-riyadh',primaryLabel:'معلم دهانات بالرياض'},
 '/services/marble-effect':{title:'دهان تأثير رخامي للجدران بالرياض | دهانات المستقبل',heading:'دهان تأثير رخامي للجدران بالرياض',primaryPath:'/services/marble-alternative-riyadh',primaryLabel:'بديل الرخام بالرياض'},
 '/services/profile-painting':{title:'بروفايل واجهات بالرياض وتشطيب خارجي | دهانات المستقبل',heading:'بروفايل واجهات بالرياض',primaryPath:'/services/exterior-painting',primaryLabel:'دهانات خارجية ودهان واجهات فلل بالرياض'},
 '/services/tank-waterproofing':{primaryPath:'/services/roof-waterproofing',primaryLabel:'عزل مائي للأسطح بالرياض'},
 '/articles/how-to-choose-painter-riyadh':{primaryPath:'/services/painter-riyadh',primaryLabel:'معلم دهانات بالرياض'},
 '/articles/stucco-or-paint':{primaryPath:'/services/venetian-stucco',primaryLabel:'استيكو للجدران في الرياض'},
 '/articles/marble-alternative-vs-natural':{primaryPath:'/services/marble-alternative-riyadh',primaryLabel:'بديل الرخام بالرياض'},
 '/articles/apartment-painting-steps-riyadh':{primaryPath:'/services/apartment-villa-painting-riyadh',primaryLabel:'دهان شقق وفلل بالرياض'},
 '/articles/before-painting':{primaryPath:'/services/wall-preparation',primaryLabel:'تجهيز الجدران قبل الدهان في الرياض'},
 '/articles/profile-or-smooth-facade':{primaryPath:'/services/profile-painting',primaryLabel:'بروفايل واجهات بالرياض'},
 '/articles/marble-effect-guide':{title:'تأثير رخامي بالدهان لجدار التلفزيون | دهانات المستقبل',primaryPath:'/services/marble-effect',primaryLabel:'دهان تأثير رخامي للجدران بالرياض'},
};
export const keywordRole=(path:string)=>KEYWORD_ROLE[path];
