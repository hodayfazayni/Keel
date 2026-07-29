import { prisma } from "@/lib/prisma";
import { getOrganizationContext } from "@/utils/organization";
import { hasPermission } from "@/lib/permissions";
import { UpgradeButton } from "@/components/reusable/upgrade-button";
import { ManageBillingButton } from "@/components/reusable/manage-billing-button";
import { SubscriptionStatus } from "@prisma/client";

export default async function BillingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ success?: string; canceled?: string }>;
}) {
  const { slug } = await params;
  const { success, canceled } = await searchParams;

  const { organization, membership } = await getOrganizationContext(slug);
  const canManageBilling = hasPermission(membership.role, "modifyOrg");

  const subscription = await prisma.subscription.findUnique({
    where: { organizationId: organization.id },
  });

  const isActive = subscription?.status === SubscriptionStatus.ACTIVE;

  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">payments and subscriptions</h1>

      {/* رسائل تظهر فور رجوع المستخدم من Stripe - تجميلية فقط،
          البيانات الفعلية تُحدَّث عبر الـ Webhook بشكل منفصل ومستقل */}
      {success && (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
          تم الدفع بنجاح! قد تستغرق بضع ثوانٍ حتى يتم تفعيل خطتك.
        </p>
      )}
      {canceled && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-700">
          تم إلغاء عملية الدفع، لم يتم خصم أي مبلغ.
        </p>
      )}

      <div className="rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground"> current plan </p>
            <p className="text-lg font-medium">
              {isActive ? "Pro" : "Free"}
            </p>
          </div>

          {isActive && subscription?.cancelAtPeriodEnd && (
            <span className="text-xs text-amber-600">
             subscritpion will end in {" "}
              {subscription.currentPeriodEnd.toDateString()}
            </span>
          )}
        </div>

        {canManageBilling && (
          <div className="mt-6">
            {isActive ? (
              <ManageBillingButton slug={slug} />
            ) : (
              <UpgradeButton slug={slug} />
            )}
          </div>
        )}

        {!canManageBilling && (
          <p className="mt-6 text-sm text-muted-foreground">
           contact owner to manage subscription
          </p>
        )}
      </div>
    </div>
  );
}