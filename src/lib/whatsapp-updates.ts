/**
 * WhatsApp Order Updates
 *
 * Generates WhatsApp click-to-chat links with pre-filled messages
 * for order status updates.
 */

interface Order {
  orderNumber: string;
  shippingName: string;
  shippingPhone: string;
  total: number | string;
}

interface WhatsAppSettings {
  whatsappNumber?: string | null;
  whatsappUpdatesEnabled?: boolean;
  whatsappUpdateOnConfirm?: boolean;
  whatsappUpdateOnShip?: boolean;
  whatsappUpdateOnDeliver?: boolean;
}

type OrderStatus = "CONFIRMED" | "SHIPPED" | "DELIVERED";

const templates: Record<OrderStatus, { en: string; ar: string }> = {
  CONFIRMED: {
    en: `Hi {name}!

Your order #{orderNumber} has been confirmed and is being prepared.

Order Total: E£{total}

Thank you for shopping with Femlura! We'll notify you when your order ships.

Questions? Reply to this message.`,
    ar: `مرحباً {name}!

تم تأكيد طلبك #{orderNumber} وجاري تجهيزه.

إجمالي الطلب: {total} ج.م

شكراً لتسوقك مع فيملورا! سنُعلمك عند شحن طلبك.

أسئلة؟ رد على هذه الرسالة.`,
  },
  SHIPPED: {
    en: `Great news, {name}!

Your order #{orderNumber} has been shipped and is on its way to you.

Track your delivery status and expect arrival within 3-5 business days.

Thank you for choosing Femlura!`,
    ar: `أخبار رائعة، {name}!

تم شحن طلبك #{orderNumber} وهو في الطريق إليك.

تتبع حالة التوصيل وتوقع الوصول خلال 3-5 أيام عمل.

شكراً لاختيارك فيملورا!`,
  },
  DELIVERED: {
    en: `Hello {name}!

Your order #{orderNumber} has been delivered.

We hope you love your new jewelry! If you have any questions or need assistance, please don't hesitate to reach out.

Thank you for being a valued Femlura customer!`,
    ar: `مرحباً {name}!

تم توصيل طلبك #{orderNumber}.

نأمل أن تحب مجوهراتك الجديدة! إذا كان لديك أي أسئلة أو تحتاج مساعدة، لا تتردد في التواصل معنا.

شكراً لكونك عميلاً قيّماً في فيملورا!`,
  },
};

/**
 * Cleans a phone number to remove non-numeric characters
 * and ensures it has the country code
 */
export function cleanPhoneNumber(phone: string): string {
  // Remove all non-numeric characters
  let cleaned = phone.replace(/[^0-9]/g, "");

  // If starts with 0, assume Egyptian number and add country code
  if (cleaned.startsWith("0")) {
    cleaned = "20" + cleaned.slice(1);
  }

  // If doesn't start with country code, assume Egyptian
  if (!cleaned.startsWith("20") && cleaned.length === 10) {
    cleaned = "20" + cleaned;
  }

  return cleaned;
}

/**
 * Generates a WhatsApp click-to-chat URL with a pre-filled message
 */
export function generateWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = cleanPhoneNumber(phone);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

/**
 * Gets the order status update message for a given status and locale
 */
export function getOrderStatusMessage(
  order: Order,
  status: OrderStatus,
  locale: string = "en"
): string {
  const template = templates[status];
  if (!template) return "";

  const message = locale === "ar" ? template.ar : template.en;

  return message
    .replace(/{name}/g, order.shippingName.split(" ")[0])
    .replace(/{orderNumber}/g, order.orderNumber)
    .replace(/{total}/g, String(order.total));
}

/**
 * Checks if WhatsApp update should be sent for the given status
 */
export function shouldSendWhatsAppUpdate(
  settings: WhatsAppSettings,
  status: string
): boolean {
  if (!settings.whatsappUpdatesEnabled || !settings.whatsappNumber) {
    return false;
  }

  switch (status) {
    case "CONFIRMED":
      return settings.whatsappUpdateOnConfirm ?? false;
    case "SHIPPED":
      return settings.whatsappUpdateOnShip ?? false;
    case "DELIVERED":
      return settings.whatsappUpdateOnDeliver ?? false;
    default:
      return false;
  }
}

/**
 * Generates the WhatsApp update link for an order status change
 */
export function getWhatsAppUpdateLink(
  order: Order,
  status: OrderStatus,
  locale: string = "en"
): string {
  const message = getOrderStatusMessage(order, status, locale);
  return generateWhatsAppLink(order.shippingPhone, message);
}
