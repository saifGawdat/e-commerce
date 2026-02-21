import { Resend } from "resend";
import prisma from "@/lib/prisma";

let resendClient: Resend | null = null;

interface EmailSettings {
  enabled: boolean;
  apiKey: string | null;
  fromAddress: string;
  fromName: string;
}

async function getEmailSettings(): Promise<EmailSettings> {
  const settings = await prisma.settings.findFirst();
  return {
    enabled: settings?.emailServiceEnabled ?? false,
    apiKey: settings?.resendApiKey ?? null,
    fromAddress: settings?.emailFromAddress ?? "noreply@femlura.com",
    fromName: settings?.emailFromName ?? "Femlura",
  };
}

function getResendClient(apiKey: string): Resend {
  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail(
  options: SendEmailOptions
): Promise<SendEmailResult> {
  try {
    const settings = await getEmailSettings();

    if (!settings.enabled) {
      return { success: false, error: "Email service is disabled" };
    }

    if (!settings.apiKey) {
      return { success: false, error: "Resend API key is not configured" };
    }

    const resend = getResendClient(settings.apiKey);

    const { data, error } = await resend.emails.send({
      from: `${settings.fromName} <${settings.fromAddress}>`,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error("Error sending email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Email templates
export function generatePriceDropEmail(params: {
  recipientName: string;
  productName: string;
  productImage: string;
  productUrl: string;
  oldPrice: number;
  newPrice: number;
  currency: string;
  locale: string;
}): { subject: string; html: string } {
  const isArabic = params.locale === "ar";
  const discount = Math.round(
    ((params.oldPrice - params.newPrice) / params.oldPrice) * 100
  );

  const subject = isArabic
    ? `🔥 تخفيض على ${params.productName}!`
    : `🔥 Price Drop on ${params.productName}!`;

  const html = `
<!DOCTYPE html>
<html dir="${isArabic ? "rtl" : "ltr"}" lang="${params.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <tr>
      <td style="padding: 40px 30px; text-align: center; background-color: #000000;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Femlura</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px 30px;">
        <h2 style="color: #333333; margin: 0 0 20px; font-size: 20px;">
          ${isArabic ? `مرحباً ${params.recipientName}!` : `Hi ${params.recipientName}!`}
        </h2>
        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px;">
          ${isArabic ? "منتج في قائمة رغباتك انخفض سعره!" : "A product on your wishlist just dropped in price!"}
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <tr>
            <td style="padding: 20px; text-align: center;">
              <img src="${params.productImage}" alt="${params.productName}" style="max-width: 200px; height: auto; border-radius: 4px;">
            </td>
          </tr>
          <tr>
            <td style="padding: 0 20px 20px;">
              <h3 style="color: #333333; margin: 0 0 10px; font-size: 18px;">${params.productName}</h3>
              <p style="margin: 0 0 10px;">
                <span style="text-decoration: line-through; color: #999999;">${params.currency}${params.oldPrice.toFixed(2)}</span>
                <span style="color: #e53935; font-weight: bold; font-size: 20px; ${isArabic ? "margin-right" : "margin-left"}: 10px;">${params.currency}${params.newPrice.toFixed(2)}</span>
              </p>
              <p style="color: #4caf50; font-weight: bold; margin: 0;">
                ${isArabic ? `وفر ${discount}%` : `Save ${discount}%`}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 20px 20px; text-align: center;">
              <a href="${params.productUrl}" style="display: inline-block; background-color: #000000; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                ${isArabic ? "تسوق الآن" : "Shop Now"}
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 30px; text-align: center; background-color: #f8f8f8; color: #999999; font-size: 12px;">
        <p style="margin: 0;">
          ${isArabic ? "تلقيت هذا البريد لأنك مشترك في تنبيهات الأسعار." : "You received this email because you subscribed to price alerts."}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return { subject, html };
}

export function generateGiftCardEmail(params: {
  recipientName: string;
  senderName: string;
  amount: number;
  currency: string;
  code: string;
  message?: string;
  locale: string;
}): { subject: string; html: string } {
  const isArabic = params.locale === "ar";

  const subject = isArabic
    ? `🎁 لديك بطاقة هدية من ${params.senderName}!`
    : `🎁 You've received a gift card from ${params.senderName}!`;

  const html = `
<!DOCTYPE html>
<html dir="${isArabic ? "rtl" : "ltr"}" lang="${params.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <tr>
      <td style="padding: 40px 30px; text-align: center; background-color: #000000;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Femlura</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px 30px; text-align: center;">
        <h2 style="color: #333333; margin: 0 0 10px; font-size: 24px;">
          ${isArabic ? "🎁 بطاقة هدية" : "🎁 Gift Card"}
        </h2>
        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px;">
          ${isArabic ? `${params.senderName} أرسل لك بطاقة هدية!` : `${params.senderName} sent you a gift card!`}
        </p>

        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 30px; color: #ffffff; margin-bottom: 30px;">
          <p style="margin: 0 0 10px; font-size: 14px; opacity: 0.9;">
            ${isArabic ? "القيمة" : "Value"}
          </p>
          <p style="margin: 0 0 20px; font-size: 36px; font-weight: bold;">
            ${params.currency}${params.amount.toFixed(2)}
          </p>
          <p style="margin: 0 0 5px; font-size: 12px; opacity: 0.9;">
            ${isArabic ? "كود البطاقة" : "Card Code"}
          </p>
          <p style="margin: 0; font-size: 24px; font-family: monospace; letter-spacing: 2px; background-color: rgba(255,255,255,0.2); padding: 10px 20px; border-radius: 6px;">
            ${params.code}
          </p>
        </div>

        ${
          params.message
            ? `
        <div style="background-color: #f8f8f8; border-radius: 8px; padding: 20px; margin-bottom: 30px; text-align: ${isArabic ? "right" : "left"};">
          <p style="margin: 0 0 10px; color: #999999; font-size: 12px;">
            ${isArabic ? "رسالة من المرسل:" : "Message from sender:"}
          </p>
          <p style="margin: 0; color: #333333; font-style: italic;">
            "${params.message}"
          </p>
        </div>
        `
            : ""
        }

        <a href="${process.env.NEXT_PUBLIC_BASE_URL || "https://femlura.com"}" style="display: inline-block; background-color: #000000; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          ${isArabic ? "تسوق الآن" : "Start Shopping"}
        </a>
      </td>
    </tr>
    <tr>
      <td style="padding: 30px; text-align: center; background-color: #f8f8f8; color: #999999; font-size: 12px;">
        <p style="margin: 0;">
          ${isArabic ? "أدخل الكود عند الدفع لاستخدام بطاقتك الهدية." : "Enter the code at checkout to redeem your gift card."}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return { subject, html };
}

export function generateBackInStockEmail(params: {
  recipientName: string;
  productName: string;
  productImage: string;
  productUrl: string;
  price: number;
  currency: string;
  locale: string;
}): { subject: string; html: string } {
  const isArabic = params.locale === "ar";

  const subject = isArabic
    ? `✨ ${params.productName} عاد للمخزون!`
    : `✨ ${params.productName} is back in stock!`;

  const html = `
<!DOCTYPE html>
<html dir="${isArabic ? "rtl" : "ltr"}" lang="${params.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <tr>
      <td style="padding: 40px 30px; text-align: center; background-color: #000000;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Femlura</h1>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px 30px;">
        <h2 style="color: #333333; margin: 0 0 20px; font-size: 20px;">
          ${isArabic ? `مرحباً ${params.recipientName}!` : `Hi ${params.recipientName}!`}
        </h2>
        <p style="color: #666666; line-height: 1.6; margin: 0 0 30px;">
          ${isArabic ? "أخبار رائعة! منتج من قائمة رغباتك عاد للمخزون." : "Great news! A product from your wishlist is back in stock."}
        </p>

        <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <tr>
            <td style="padding: 20px; text-align: center;">
              <img src="${params.productImage}" alt="${params.productName}" style="max-width: 200px; height: auto; border-radius: 4px;">
            </td>
          </tr>
          <tr>
            <td style="padding: 0 20px 20px;">
              <h3 style="color: #333333; margin: 0 0 10px; font-size: 18px;">${params.productName}</h3>
              <p style="color: #333333; font-weight: bold; font-size: 20px; margin: 0 0 15px;">
                ${params.currency}${params.price.toFixed(2)}
              </p>
              <p style="color: #4caf50; font-weight: bold; margin: 0;">
                ${isArabic ? "✓ متوفر الآن" : "✓ In Stock Now"}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 20px 20px; text-align: center;">
              <a href="${params.productUrl}" style="display: inline-block; background-color: #000000; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                ${isArabic ? "اشتري الآن" : "Buy Now"}
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding: 30px; text-align: center; background-color: #f8f8f8; color: #999999; font-size: 12px;">
        <p style="margin: 0;">
          ${isArabic ? "تلقيت هذا البريد لأنك مشترك في تنبيهات المخزون." : "You received this email because you subscribed to stock alerts."}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  return { subject, html };
}
