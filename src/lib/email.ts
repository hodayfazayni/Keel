import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInvitationEmail({
  to,
  organizationName,
  invitationToken,
  inviterName,
}: {
  to: string;
  organizationName: string;
  invitationToken: string;
  inviterName: string;
}) {
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${invitationToken}`;

  console.log("before resend");
  const { data, error } = await resend.emails.send({

    from: "onboarding@resend.dev",
    to,
    subject: `${inviterName} invited you to join${organizationName}`,
    html: `
      <div style="font-family: sans-serif; padding: 24px;">
        <h2>invitation to join ${organizationName}</h2>
        <p>${inviterName} invites you to join this organization</p>
        <a href="${inviteUrl}" style="display:inline-block; padding:10px 20px; background:#000; color:#fff; text-decoration:none; border-radius:6px;">
         accept
        </a>
        <p style="color:#888; font-size:12px; margin-top:16px;">
         expires in 48 hours
        </p>
      </div>
    `,
  });


  if (error) {
    throw new Error(`failed to send email: ${error.message}`);
  }

  return data;
}