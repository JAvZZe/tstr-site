// src/lib/email.ts
// Lightweight Resend API client using fetch (avoids 321 KB Resend SDK bundle)
// Resend API: https://resend.com/docs/api-reference/emails/send-email

interface ResendResponse {
  id?: string;
  error?: { message: string };
}

async function sendViaResend(
  apiKey: string,
  from: string,
  to: string[],
  subject: string,
  html: string,
  text?: string
): Promise<{ success: boolean; error?: string }> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      html,
      text,
    }),
  });

  const data: ResendResponse = await response.json();

  if (!response.ok || data.error) {
    const errorMsg = data.error?.message || `HTTP ${response.status}`;
    console.error('Email send error:', errorMsg);
    return { success: false, error: errorMsg };
  }

  return { success: true };
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export const sendEmail = async (
  to: string,
  template: EmailTemplate
): Promise<{ success: boolean; error?: string }> => {
  try {
    const apiKey = import.meta.env.RESEND_API_KEY || import.meta.env.PUBLIC_RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('RESEND_API_KEY environment variable is not set');
    }
    const fromEmail = import.meta.env.RESEND_FROM_EMAIL || 'noreply@mail.tstrhub.com';

    return await sendViaResend(
      apiKey,
      fromEmail,
      [to],
      template.subject,
      template.html,
      template.text
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('Email service error:', err);
    return { success: false, error: `Email service unavailable: ${errorMsg}` };
  }
};

export const createDraftSaveEmail = (resumeToken: string, expiresAt: string): EmailTemplate => ({
  subject: 'Resume Your TSTR.directory Claim',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #000080; margin: 0;">TSTR.directory</h1>
        <p style="color: #6B7280; margin: 5px 0;">Testing Services Directory</p>
      </div>

      <div style="background-color: #F9FAFB; padding: 30px; border-radius: 8px; margin-bottom: 30px;">
        <h2 style="color: #1F2937; margin-top: 0;">Resume Your Claim</h2>
        <p style="color: #4B5563; line-height: 1.6;">
          You've saved a draft claim on TSTR.directory. Click the link below to resume where you left off:
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${import.meta.env.PUBLIC_BASE_URL}/claim?resume=${resumeToken}"
             style="background-color: #000080; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
            Resume Your Claim
          </a>
        </div>

        <div style="background-color: white; padding: 20px; border-radius: 6px; border-left: 4px solid #000080;">
          <p style="margin: 0; color: #374151; font-size: 14px;">
            <strong>Expires:</strong> ${new Date(expiresAt).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <p style="margin: 10px 0 0 0; color: #6B7280; font-size: 14px;">
            Save this email for your records. If you didn't save this draft, you can safely ignore this message.
          </p>
        </div>
      </div>

      <div style="text-align: center; color: #9CA3AF; font-size: 12px;">
        <p>This is an automated message from TSTR.directory. Please do not reply to this email.</p>
      </div>
    </div>
  `,
  text: `Resume your TSTR.directory claim: ${import.meta.env.PUBLIC_BASE_URL}/claim?resume=${resumeToken}

Expires: ${new Date(expiresAt).toLocaleDateString()}

This is an automated message from TSTR.directory. If you didn't save this draft, you can safely ignore this email.`,
});

export const createVerificationEmail = (
  providerName: string,
  verificationToken: string,
  expiresAt: string
): EmailTemplate => ({
  subject: 'Verify Your TSTR.directory Claim',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #000080; margin: 0;">TSTR.directory</h1>
        <p style="color: #6B7280; margin: 5px 0;">Testing Services Directory</p>
      </div>

      <div style="background-color: #F9FAFB; padding: 30px; border-radius: 8px; margin-bottom: 30px;">
        <h2 style="color: #1F2937; margin-top: 0;">Verify Your Claim</h2>
        <p style="color: #4B5563; line-height: 1.6;">
          A claim has been submitted for <strong>${providerName}</strong> on TSTR.directory.
          To verify ownership and complete the claim process, please use the verification code below:
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <div style="background-color: white; border: 2px solid #000080; border-radius: 8px; padding: 20px; display: inline-block;">
            <div style="font-family: monospace; font-size: 24px; font-weight: bold; color: #000080; letter-spacing: 2px;">
              ${verificationToken}
            </div>
          </div>
        </div>

        <div style="background-color: #FEF3C7; padding: 20px; border-radius: 6px; border-left: 4px solid #F59E0B;">
          <p style="margin: 0; color: #92400E; font-size: 14px;">
            <strong>Important:</strong> This code expires on ${new Date(
              expiresAt
            ).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}. For security reasons, verification codes are only valid for 24 hours.
          </p>
        </div>
      </div>

      <div style="background-color: #F3F4F6; padding: 20px; border-radius: 6px; margin-bottom: 20px;">
        <h3 style="color: #374151; margin-top: 0;">What happens next?</h3>
        <ol style="color: #4B5563; line-height: 1.6;">
          <li>Enter the verification code on the claim page</li>
          <li>Your claim will be reviewed by our team</li>
          <li>You'll receive confirmation once approved</li>
          <li>Your listing will be marked as verified</li>
        </ol>
      </div>

      <div style="text-align: center; color: #9CA3AF; font-size: 12px;">
        <p>This is an automated message from TSTR.directory. Please do not reply to this email.</p>
        <p>If you didn't submit this claim, you can safely ignore this message.</p>
      </div>
    </div>
  `,
  text: `Verify your TSTR.directory claim for ${providerName}

Verification Code: ${verificationToken}

Expires: ${new Date(expiresAt).toLocaleDateString()}

What happens next:
1. Enter the verification code on the claim page
2. Your claim will be reviewed by our team
3. You'll receive confirmation once approved
4. Your listing will be marked as verified

This is an automated message from TSTR.directory. If you didn't submit this claim, you can safely ignore this message.`,
});

export const generateVerificationToken = (): string => {
  // Generate a 6-character alphanumeric token
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let token = '';
  for (let i = 0; i < 6; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
};

export const createEFTPaymentEmail = (
  reference: string,
  amount: string,
  planName: string
): EmailTemplate => ({
  subject: `Payment Instructions: ${planName} Plan - Ref: ${reference}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #000080; margin: 0;">TSTR.directory</h1>
        <p style="color: #6B7280; margin: 5px 0;">Testing Services Directory</p>
      </div>

      <div style="background-color: #F9FAFB; padding: 30px; border-radius: 8px; margin-bottom: 30px;">
        <h2 style="color: #1F2937; margin-top: 0;">Bank Transfer Instructions</h2>
        <p style="color: #4B5563; line-height: 1.6;">
          Thank you for choosing the <strong>${planName}</strong> plan.
          Please use the details below to complete your payment of <strong>${amount}</strong>.
        </p>

        <div style="background-color: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #6B7280;">Bank Name:</td>
              <td style="padding: 8px 0; color: #1F2937; font-weight: 600; text-align: right;">First Business Zero</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6B7280;">Account Type:</td>
              <td style="padding: 8px 0; color: #1F2937; font-weight: 600; text-align: right;">Current Account</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6B7280;">Account Number:</td>
              <td style="padding: 8px 0; color: #1F2937; font-weight: 600; text-align: right;">63190154070</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6B7280;">Bank Code (FNB):</td>
              <td style="padding: 8px 0; color: #1F2937; font-weight: 600; text-align: right;">250655</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #6B7280;">SWIFT Code:</td>
              <td style="padding: 8px 0; color: #1F2937; font-weight: 600; text-align: right;">FIRNZAJJ</td>
            </tr>
            <tr style="border-top: 1px dashed #E5E7EB;">
              <td style="padding: 12px 0 0 0; color: #000080; font-weight: bold;">Reference:</td>
              <td style="padding: 12px 0 0 0; color: #000080; font-weight: bold; font-size: 1.1em; text-align: right;">${reference}</td>
            </tr>
          </table>
        </div>

        <p style="color: #4B5563; font-size: 14px; margin-top: 20px;">
          <strong>Next Steps:</strong><br>
          1. Make the transfer using the reference above.<br>
          2. Email proof of payment to sales@mail.tstrhub.com.<br>
          3. Your account will be upgraded once funds clear (usually 24-48 hours).
        </p>
      </div>

      <div style="text-align: center; color: #9CA3AF; font-size: 12px;">
        <p>This is an automated message from TSTR.directory. Please do not reply to this email.</p>
      </div>
    </div>
  `,
  text: `Payment Instructions for TSTR.directory ${planName} Plan

Amount: ${amount}

Bank Details:
Bank: First Business Zero
Account Type: Current Account
Account Number: 63190154070
Branch Code: 250655
SWIFT: FIRNZAJJ
Reference: ${reference}

Please email proof of payment to sales@mail.tstrhub.com. Your account will be upgraded once funds clear.`,
});

export const createCryptoPaymentEmail = (
  reference: string,
  amount: string,
  planName: string,
  walletAddress: string
): EmailTemplate => ({
  subject: `Bitcoin Payment Instructions: ${planName} Plan - Ref: ${reference}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #000080; margin: 0;">TSTR.directory</h1>
        <p style="color: #6B7280; margin: 5px 0;">Testing Services Directory</p>
      </div>
      <div style="background-color: #F9FAFB; padding: 30px; border-radius: 8px; margin-bottom: 30px;">
        <h2 style="color: #1F2937; margin-top: 0;">Bitcoin Payment Instructions</h2>
        <p style="color: #4B5563; line-height: 1.6;">
          Thank you for choosing the <strong>${planName}</strong> plan.
          Please send <strong>${amount}</strong> equivalent in Bitcoin to the address below.
        </p>
        <div style="background-color: white; border: 1px solid #E5E7EB; border-radius: 8px; padding: 20px; margin: 20px 0; word-break: break-all;">
          <p style="color: #6B7280; margin-bottom: 8px; font-size: 14px;">Bitcoin Wallet Address:</p>
          <p style="color: #1F2937; font-weight: 600; font-family: monospace; font-size: 16px; margin: 0;">${walletAddress}</p>
          
          <div style="border-top: 1px dashed #E5E7EB; margin-top: 20px; padding-top: 12px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #000080; font-weight: bold;">Reference:</td>
                <td style="padding: 8px 0; color: #000080; font-weight: bold; font-size: 1.1em; text-align: right;">${reference}</td>
              </tr>
            </table>
          </div>
        </div>
        <p style="color: #4B5563; font-size: 14px; margin-top: 20px;">
          <strong>Next Steps:</strong><br>
          1. Send the Bitcoin payment to the address above.<br>
          2. Email proof of payment or transaction hash to <a href="mailto:sales@mail.tstrhub.com">sales@mail.tstrhub.com</a>.<br>
          3. Your account will be upgraded within 24 hours of 3 network confirmations.
        </p>
      </div>
      <div style="text-align: center; color: #9CA3AF; font-size: 12px;">
        <p>This is an automated message from TSTR.directory. Please do not reply to this email.</p>
      </div>
    </div>
  `,
  text: `Bitcoin Payment Instructions for TSTR.directory ${planName} Plan

Amount (USD): ${amount}
Reference: ${reference}

Bitcoin Wallet Address:
${walletAddress}

Please email proof of payment or transaction hash to sales@mail.tstrhub.com. Your account will be upgraded once the transaction has 3 network confirmations.`,
});

export const createClaimStatusEmail = (
  providerName: string,
  status: 'approved' | 'rejected'
): EmailTemplate => ({
  subject: `Your TSTR.directory Claim: ${status === 'approved' ? 'Approved' : 'Update'}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #000080; margin: 0;">TSTR.directory</h1>
        <p style="color: #6B7280; margin: 5px 0;">Testing Services Directory</p>
      </div>
      <div style="background-color: #F9FAFB; padding: 30px; border-radius: 8px;">
        <h2 style="color: #1F2937; margin-top: 0;">Claim ${status === 'approved' ? 'Approved' : 'Update'}</h2>
        <p style="color: #4B5563; line-height: 1.6;">
          ${
            status === 'approved'
              ? `Your claim for <strong>${providerName}</strong> has been approved. Your listing is now marked as claimed and can be edited from your account.`
              : `Your claim for <strong>${providerName}</strong> has been reviewed and cannot be approved at this time. Please contact sales@mail.tstrhub.com if you believe this is an error.`
          }
        </p>
        ${
          status === 'approved'
            ? `<div style="text-align: center; margin: 30px 0;">
                <a href="${import.meta.env.PUBLIC_BASE_URL}/claim" style="background-color: #000080; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">
                  Manage Your Listing
                </a>
              </div>`
            : ''
        }
      </div>
      <div style="text-align: center; color: #9CA3AF; font-size: 12px; margin-top: 20px;">
        <p>This is an automated message from TSTR.directory. Please do not reply.</p>
      </div>
    </div>
  `,
  text: `Your TSTR.directory claim for ${providerName} has been ${status}. ${
    status === 'approved'
      ? `You can now manage your listing at ${import.meta.env.PUBLIC_BASE_URL}/claim.`
      : 'Please contact sales@mail.tstrhub.com if you have questions.'
  }`,
});
