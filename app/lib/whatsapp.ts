// Direct WhatsApp quote links built from the CMS settings number.
export function waNumber(value?:string){return String(value||'').replace(/\D/g,'')}
export function waQuoteLink(whatsapp?:string,service?:string){
 const number=waNumber(whatsapp);if(!number)return '/contact';
 const text=service?`مرحبًا دهانات المستقبل، أرغب في طلب عرض سعر لخدمة: ${service}.`:'مرحبًا دهانات المستقبل، أرغب في طلب عرض سعر.';
 return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
