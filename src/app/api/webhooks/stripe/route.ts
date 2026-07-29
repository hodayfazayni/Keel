import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { SubscriptionStatus } from "@prisma/client";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  // لازم نقرأ الجسم كنص خام (raw) قبل أي parsing — التحقق من التوقيع
  // يعتمد على البايتات الأصلية بالضبط كما أرسلتها Stripe
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // هذا السطر هو خط الدفاع الحقيقي الوحيد هنا — يتأكد أن الطلب
    // فعلاً من Stripe نفسها، وليس من أي طرف يحاول انتحال حدث دفع وهمي
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error("failed to check Webhook:", error);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const organizationId = session.metadata?.organizationId;

        if (!organizationId) {
          console.error("checkout.session.completed بدون organizationId بالـ metadata");
          break;
        }

        // نجيب تفاصيل الاشتراك الكاملة من Stripe (الـ session نفسها لا تحتوي كل التفاصيل)
        const subscription = await stripe.subscriptions.retrieve(
          session.subscription as string
        );

        await prisma.subscription.upsert({
          where: { organizationId },
          create: {
            organizationId,
            stripeSubscriptionId: subscription.id,
            status: SubscriptionStatus.ACTIVE,
            currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          },
          update: {
            stripeSubscriptionId: subscription.id,
            status: SubscriptionStatus.ACTIVE,
            currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          },
        });

        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status:
              subscription.status === "active"
                ? SubscriptionStatus.ACTIVE
                : subscription.status === "past_due"
                  ? SubscriptionStatus.PAST_DUE
                  : SubscriptionStatus.CANCELED,
            currentPeriodEnd: new Date(subscription.items.data[0].current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          },
        });

        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: { status: SubscriptionStatus.CANCELED },
        });

        break;
      }

      default:
        // أحداث أخرى ما نتعامل معها حالياً — نتجاهلها بأمان بدون خطأ
        break;
    }
  } catch (error) {
    console.error("خطأ أثناء معالجة حدث Stripe:", error);
    return NextResponse.json({ error: "webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}