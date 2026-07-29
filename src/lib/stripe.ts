import Stripe from "stripe";

// لا نحدد apiVersion يدوياً هنا عمداً — مكتبة "stripe" الرسمية تلتزم تلقائياً
// بالإصدار الذي كُتبت أجل التوافق معه وقت تثبيتها (موجود بـ package.json).
// لو احتجت تثبيت إصدار محدد لاحقاً، تأكد من القيمة الصحيحة الحالية
// من توثيق Stripe مباشرة بدل افتراضها يدوياً.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  typescript: true,
});
