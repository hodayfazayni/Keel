"use server";

import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/permissions";
import { getOrganizationContext } from "@/utils/organization";
import { auth } from "@/auth";

export async function createCheckoutSession(slug: string) {
  const session = await auth();

  if(!session){
    return { success: false as const, message: "you should log in first"}
  }
  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "modifyOrg");
  if (!permission) {
    return { success: false as const, message: "only the owner can manage this organization" };
  }

  let customerId = organization.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email ?? undefined,
      metadata: { organizationId: organization.id },
    });

    customerId = customer.id;

    await prisma.organization.update({
      where: { id: organization.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [{ price: process.env.STRIPE_PRO_PRICE_ID!, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/${slug}/billing?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/${slug}/billing?canceled=true`,
    // نمرر organizationId هنا عشان الـ Webhook يقدر يربط الاشتراك بالمؤسسة الصحيحة لاحقاً
    metadata: { organizationId: organization.id },
  });

  if (!checkoutSession.url) {
    return { success: false as const, message: "failed to create session" };
  }

  return { success: true as const, url: checkoutSession.url };
}

export async function createBillingPortalSession(slug: string) {
  const { organization, membership } = await getOrganizationContext(slug);

  const permission = hasPermission(membership.role, "modifyOrg");
  if (!permission) {
    return { success: false as const, message: "only the owner can modify this organization" };
  }

  if (!organization.stripeCustomerId) {
    return { success: false as const, message: "there is no active subscription" };
  }

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: organization.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/${slug}/billing`,
  });

  return { success: true as const, url: portalSession.url };
}