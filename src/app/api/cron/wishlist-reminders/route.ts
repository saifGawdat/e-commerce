import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail, generatePriceDropEmail, generateBackInStockEmail } from "@/lib/email";

// Verify cron secret
function verifyCronSecret(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return true; // Allow in development

  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${cronSecret}`;
}

// POST - Send wishlist reminder notifications
export async function POST(request: NextRequest) {
  try {
    if (!verifyCronSecret(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.settings.findFirst();

    if (!settings?.wishlistRemindersEnabled) {
      return NextResponse.json({
        success: true,
        message: "Wishlist reminders are disabled",
        sent: 0,
      });
    }

    if (!settings.emailServiceEnabled || !settings.resendApiKey) {
      return NextResponse.json({
        success: true,
        message: "Email service is not configured",
        sent: 0,
      });
    }

    const priceDropThreshold = settings.wishlistPriceDropThreshold || 10;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://femlura.com";
    const currency = settings.currencySymbol || "E£";

    // Get all wishlist items with user preferences
    const wishlistItems = await prisma.wishlistItem.findMany({
      where: {
        user: {
          notificationPreference: {
            OR: [
              { wishlistPriceDrop: true },
              { wishlistBackInStock: true },
            ],
            emailNotifications: true,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            notificationPreference: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            inStock: true,
            images: {
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    });

    let sentCount = 0;
    const notificationLogs: any[] = [];

    for (const item of wishlistItems) {
      const prefs = item.user.notificationPreference;
      if (!prefs) continue;

      const currentPrice = Number(item.product.price);
      const priceAtAdd = item.priceAtAdd ? Number(item.priceAtAdd) : currentPrice;
      const recipientEmail = prefs.preferredEmail || item.user.email;
      const recipientName = item.user.name || "Customer";

      // Check for price drop
      if (prefs.wishlistPriceDrop && item.priceAtAdd) {
        const priceDrop = ((priceAtAdd - currentPrice) / priceAtAdd) * 100;

        if (priceDrop >= priceDropThreshold) {
          // Check if already notified for this price
          if (
            item.notifiedForPrice &&
            Number(item.notifiedForPrice) <= currentPrice
          ) {
            continue;
          }

          // Check if notified within last 24 hours
          if (item.lastNotifiedAt) {
            const hoursSinceNotified =
              (Date.now() - new Date(item.lastNotifiedAt).getTime()) / (1000 * 60 * 60);
            if (hoursSinceNotified < 24) {
              continue;
            }
          }

          // Generate and send email
          const productImage = item.product.images[0]?.url || "";
          const productUrl = `${baseUrl}/product/${item.product.slug}`;

          const emailContent = generatePriceDropEmail({
            recipientName,
            productName: item.product.name,
            productImage,
            productUrl,
            oldPrice: priceAtAdd,
            newPrice: currentPrice,
            currency,
            locale: "en",
          });

          const result = await sendEmail({
            to: recipientEmail,
            subject: emailContent.subject,
            html: emailContent.html,
          });

          // Log notification
          notificationLogs.push({
            userId: item.user.id,
            type: "PRICE_DROP",
            channel: "EMAIL",
            subject: emailContent.subject,
            productId: item.product.id,
            status: result.success ? "SENT" : "FAILED",
            errorMessage: result.error,
            sentAt: result.success ? new Date() : null,
          });

          if (result.success) {
            sentCount++;

            // Update wishlist item
            await prisma.wishlistItem.update({
              where: { id: item.id },
              data: {
                lastNotifiedAt: new Date(),
                notifiedForPrice: currentPrice,
              },
            });
          }
        }
      }

      // Check for back in stock
      if (
        prefs.wishlistBackInStock &&
        item.product.inStock &&
        item.lastNotifiedAt
      ) {
        // Check if was notified when out of stock (indicated by having priceAtAdd but no recent notification)
        const daysSinceNotified = item.lastNotifiedAt
          ? (Date.now() - new Date(item.lastNotifiedAt).getTime()) / (1000 * 60 * 60 * 24)
          : 999;

        // Only send if not recently notified
        if (daysSinceNotified < 7) {
          continue;
        }

        const productImage = item.product.images[0]?.url || "";
        const productUrl = `${baseUrl}/product/${item.product.slug}`;

        const emailContent = generateBackInStockEmail({
          recipientName,
          productName: item.product.name,
          productImage,
          productUrl,
          price: currentPrice,
          currency,
          locale: "en",
        });

        const result = await sendEmail({
          to: recipientEmail,
          subject: emailContent.subject,
          html: emailContent.html,
        });

        notificationLogs.push({
          userId: item.user.id,
          type: "BACK_IN_STOCK",
          channel: "EMAIL",
          subject: emailContent.subject,
          productId: item.product.id,
          status: result.success ? "SENT" : "FAILED",
          errorMessage: result.error,
          sentAt: result.success ? new Date() : null,
        });

        if (result.success) {
          sentCount++;

          await prisma.wishlistItem.update({
            where: { id: item.id },
            data: {
              lastNotifiedAt: new Date(),
            },
          });
        }
      }
    }

    // Save notification logs
    if (notificationLogs.length > 0) {
      await prisma.notificationLog.createMany({
        data: notificationLogs,
      });
    }

    return NextResponse.json({
      success: true,
      sent: sentCount,
      processed: wishlistItems.length,
      message: `Sent ${sentCount} notifications`,
    });
  } catch (error) {
    console.error("Error sending wishlist reminders:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}

// GET - For manual trigger or health check
export async function GET(request: NextRequest) {
  return POST(request);
}
