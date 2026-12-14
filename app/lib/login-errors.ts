type AuthFailure = {code?: string; status?: number; message?: string};

export function loginFailure(error: AuthFailure) {
  if (error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit' || error.status === 429) {
    const seconds = error.message?.match(/after (\d+) seconds/i)?.[1];
    return {
      status: 429,
      retryAfter: seconds ? Math.max(1, Number(seconds)) : 60,
      error: seconds
        ? `انتظر ${seconds} ثانية قبل طلب رابط آخر.`
        : 'بلغ إرسال روابط الدخول حد Supabase المسموح. تكرار الضغط لن يرسل رسالة جديدة؛ انتظر تجدد الحد قبل طلب رابط جديد.',
    };
  }
  if (error.code === 'invalid_credentials') return {status: 401, retryAfter: 0, error: 'البريد أو كلمة المرور غير صحيحين.'};
  if (error.code === 'email_not_confirmed') return {status: 401, retryAfter: 0, error: 'أكّد بريد الإدارة من رسالة التأكيد أولًا.'};
  if (error.code === 'email_address_not_authorized') return {status: 503, retryAfter: 0, error: 'خدمة البريد الحالية لا تسمح بالإرسال إلى هذا العنوان. يلزم ضبط خدمة إرسال البريد.'};
  return {status: 503, retryAfter: 0, error: 'خدمة تسجيل الدخول غير متاحة مؤقتًا. حاول لاحقًا.'};
}

export function callbackFailure(reason?: string) {
  if (reason === 'browser') return 'افتح أحدث رابط دخول في نفس المتصفح الذي طلبته منه. المتصفح الداخلي للتطبيق قد يختلف عن Chrome.';
  if (reason === 'expired' || reason === 'failed') return 'رابط الدخول منتهي أو استُخدم بالفعل. اطلب رابطًا جديدًا وافتح أحدث رسالة مرة واحدة في نفس المتصفح.';
  if (reason === 'account') return 'هذا الحساب لا يملك صلاحية إدارة الموقع. استخدم بريد مالك الموقع.';
  if (reason === 'session' || reason === 'ok') return 'نجح تسجيل الدخول لكن جلسة اللوحة لم تثبت في المتصفح. حدّث الصفحة وحاول مرة أخرى، وإن تكرر أغلق تبويب اللوحة وافتح /admin من جديد.';
  if (reason === 'invalid') return 'كلمة المرور غير صحيحة. تأكد منها وحاول مرة أخرى، أو استخدم «نسيت كلمة المرور» لتعيين واحدة جديدة.';
  if (reason === 'rate') return 'محاولات كثيرة في وقت قصير. انتظر قليلًا ثم حاول مرة أخرى.';
  if (reason === 'unavailable') return 'خدمة تسجيل الدخول غير متاحة مؤقتًا. حاول بعد قليل.';
  return '';
}
