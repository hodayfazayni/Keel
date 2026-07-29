import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getInvitationPreview } from "@/utils/invitation";
import { AcceptInvitationButton } from "@/components/reusable/invitation/accept-invitation-button";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const session = await auth();


  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/invite/${token}`);
  }

  const preview = await getInvitationPreview(token);

  if (!preview.success) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-destructive">
            {preview.message}
          </h1>
        </div>
      </div>
    );
  }

  if (preview.invitationEmail !== session.user.email) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-destructive">
           this invitation is not yours
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            the current invitation was send to another email
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-lg border p-6 text-center">
        <h1 className="text-lg font-semibold">
         you got invited to join {preview.organizationName}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
         as: {preview.role}
        </p>

        <AcceptInvitationButton token={token} />
      </div>
    </div>
  );
}