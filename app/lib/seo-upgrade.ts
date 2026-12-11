import {addedRecords,enhancedRecords} from './content-v2';
import {seedContent} from './seeds';
// Apply only fields still matching shipped content. CMS edits and drafts take precedence.
export async function upgradeSeo(db:D1Database,now:string){
 const done=await db.prepare("SELECT value FROM site_settings WHERE key='_seo_v3'").first();if(done)return;
 const changes:Record<string,Record<string,string>>={
  'pages/home':{heading:'دهانات داخلية وتشطيبات ديكورية في الرياض',hero_subtitle:'من اختيار ألوان الجدران إلى تجهيز السطح وتنفيذ الدهان والاستيكو والتأثير الرخامي. جرّب كتالوج لون واطلب عرضًا يناسب مساحتك.',seo_title:'دهانات داخلية وديكورات جدران بالرياض | لون',seo_description:'لون لأعمال الدهانات الداخلية والتشطيبات الديكورية بالرياض: دهان شقق وفلل، استيكو وتأثير رخامي وتجهيز الجدران. استكشف الكتالوج واطلب عرض سعر.'},
  'pages/services':{heading:'خدمات الدهانات والديكورات الداخلية بالرياض',seo_title:'خدمات دهانات وتشطيبات ديكورية بالرياض | لون'},
  'services/interior-painting':{heading:'دهانات داخلية للشقق والفلل بالرياض',seo_title:'دهانات داخلية ودهان شقق وفلل بالرياض | لون',summary:'دهان جدران الشقق والفلل والمساحات الداخلية بالرياض، مع تجهيز السطح واختيار الألوان ودرجة اللمعة حسب الاستخدام.',primary_topic:'دهانات داخلية بالرياض'},
  'services/decorative-finishes':{heading:'دهانات ديكورية وتشطيبات زخرفية بالرياض',primary_topic:'دهانات ديكورية بالرياض'},
  'services/color-consultation':{heading:'اختيار وتنسيق ألوان الدهانات في الرياض'},
  'services/venetian-stucco':{heading:'استيكو ودهانات زخرفية للجدران بالرياض'},
  'services/marble-effect':{heading:'دهانات بتأثير رخامي للجدران بالرياض'},
  'services/wall-preparation':{heading:'تجهيز ومعالجة الجدران قبل الدهان بالرياض'}
 };
 const extras:Record<string,{title:string;body:string;path:string;label:string}>={
  'interior-painting':{title:'دهان شقة أم تجديد فيلا؟ حدد نطاق العمل',body:'عند طلب دهان شقة بالرياض، وضّح عدد الغرف والأسقف المطلوب دهانها وهل المكان مفروش أم فارغ. وفي أعمال الفلل، يساعد تقسيم التنفيذ على مراحل في تنظيم استخدام الغرف وحماية الأثاث.\nتعتمد تكلفة الدهانات الداخلية على مساحة السطح وحالته ونوع المنتج وعدد الألوان والتفاصيل حول الأبواب والنوافذ. اطلب عرضًا يوضح تجهيز الجدران والخامات والحماية والتنظيف، لتقارن بنود العمل بوضوح.',path:'/services/wall-preparation',label:'تعرف على تجهيز الجدران قبل الدهان'},
  'decorative-finishes':{title:'اختيار ديكور جدار الصالة أو المدخل',body:'لجدار تلفزيون أو مدخل أو مجلس، قارن الملمس مع الأرضية والإضاءة قبل اعتماد التشطيب. دهانات الجدران الديكورية قد تكون هادئة بتدرجات متقاربة أو بارزة بعروق وتباين أوضح.\nابدأ بجدار واحد عندما تكون المفروشات كثيرة التفاصيل، وراجع العينة من مسافة الجلوس. يوضح عرض التنفيذ نوع التشطيب ومساحته وتحضير السطح وطريقة الحماية المطلوبة.',path:'/services/venetian-stucco',label:'استكشف الاستيكو للجدران'},
  'color-consultation':{title:'ألوان غرف النوم والصالات والمجالس',body:'في غرفة النوم، قارن اللون مع الستائر والمفروشات في الإضاءة المسائية. وفي الصالة أو المجلس، راجع الدرجة بجوار الأرضيات وأكبر قطعة أثاث. اللون الفاتح أو الداكن قرار مرتبط بمساحتك وليس قاعدة واحدة لكل المنازل.\nأرسل صورًا بضوء النهار وصورة تحت الإضاءة المعتادة مع الألوان التي تفضلها، لنناقش لوحة متناسقة قبل اختيار عينة الدهان.',path:'/catalog',label:'جرّب كتالوج ألوان الدهانات'},
  'venetian-stucco':{title:'ما الذي يحدد تكلفة الاستيكو؟',body:'تختلف تكلفة تنفيذ الاستيكو حسب مساحة الجدار ونعومة السطح والخامة وطريقة الصقل وتعقيد النقشة. وضّح ما إذا كان الجدار جديدًا أو يحتاج إزالة تشطيب قديم، وأرسل صورة للتأثير الذي تريده.\nاعتماد عينة يحدد درجة التباين والملمس قبل تطبيق المساحة كاملة. قد تظهر فروق طبيعية في حركة التطبيق اليدوي، لذلك تُناقش حدود التشابه مع العينة ضمن الاتفاق.',path:'/articles/stucco-or-paint',label:'قارن الاستيكو بالدهان التقليدي'},
  'marble-effect':{title:'التأثير الرخامي أم ألواح بديل الرخام؟',body:'هذه الخدمة تتناول تشطيب الجدران بتأثير رخامي. ألواح بديل الرخام مادة وطريقة تركيب مختلفة، فلا يكفي تشابه الصور للحكم على الخامة. اذكر النوع المقصود عند طلب العرض حتى يتضح نطاق التنفيذ.\nحدّد اتجاه العروق وحجمها بالنسبة للجدار ومواقع الأثاث ومفاتيح الكهرباء. تساعد مراجعة هذه التفاصيل قبل التنفيذ على اختيار تكوين متوازن.',path:'/articles/marble-effect-guide',label:'دليل اختيار العروق الرخامية'},
  'wall-preparation':{title:'تجهيز الجدار الجديد وتجديد الدهان القديم',body:'عند تجديد دهانات منزل، نراجع تماسك الطبقة القديمة وتفاوت السطح قبل تحديد المعجون والصنفرة والبطانة. أما الجدار الجديد فيحتاج تقييم جفاف السطح ومناسبته للنظام الدهاني المختار.\nوضّح في صور المعاينة مواضع التقشر أو الثقوب أو آثار الرطوبة. معالجة سبب الرطوبة تسبق التشطيب، ولا يُعتمد الدهان لإخفاء مشكلة مستمرة.',path:'/articles/before-painting',label:'خطوات الاستعداد قبل الدهان'}
 };
 const baselines=[...seedContent.map(r=>enhancedRecords.find(e=>e.id===r.id)||r),...addedRecords];
 const statements:D1PreparedStatement[]=[];
 for(const base of baselines){
  const patch=changes[base.type+'/'+base.slug];const extra=base.type==='services'?extras[base.slug]:undefined;if(!patch&&!extra)continue;
  const row=await db.prepare('SELECT data,version FROM content_records WHERE id=? AND NOT EXISTS(SELECT 1 FROM content_drafts WHERE record_id=?)').bind(base.id,base.id).first<{data:string;version:number}>();if(!row)continue;
  const data=JSON.parse(row.data);let changed=false;
  for(const [key,value] of Object.entries(patch||{})){if(JSON.stringify(data[key])===JSON.stringify(base.data[key])){data[key]=value;changed=true;}}
  if(extra&&!data.sections?.length){data.sections=[{id:'seo-service-details',...extra}];changed=true;}
  if(changed)statements.push(db.prepare('UPDATE content_records SET data=?,updated_at=?,version=version+1 WHERE id=? AND version=? AND NOT EXISTS(SELECT 1 FROM content_drafts WHERE record_id=?)').bind(JSON.stringify(data),now,base.id,row.version,base.id));
 }
 statements.push(db.prepare("INSERT OR IGNORE INTO site_settings(key,value,updated_at) VALUES('_seo_v3','1',?)").bind(now));
 await db.batch(statements);
}
