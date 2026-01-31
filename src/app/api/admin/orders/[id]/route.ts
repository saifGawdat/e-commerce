import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { shouldSendWhatsAppUpdate, getWhatsAppUpdateLink } from "@/lib/whatsapp-updates";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};

    if (body.status) {
      updateData.status = body.status;
    }

    if (body.paymentStatus) {
      updateData.paymentStatus = body.paymentStatus;
    }

    const order = await prisma.order.update({
      where: { id },
      data: updateData,
    });

    // Generate WhatsApp update link if enabled
    let whatsappLink: string | null = null;

    if (body.status) {
      const settings = await prisma.settings.findFirst({
        select: {
          whatsappUpdatesEnabled: true,
          whatsappNumber: true,
          whatsappUpdateOnConfirm: true,
          whatsappUpdateOnShip: true,
          whatsappUpdateOnDeliver: true,
        },
      });

      if (settings && shouldSendWhatsAppUpdate(settings, body.status)) {
        whatsappLink = getWhatsAppUpdateLink(
          {
            orderNumber: order.orderNumber,
            shippingName: order.shippingName,
            shippingPhone: order.shippingPhone,
            total: Number(order.total),
          },
          body.status,
          "en" // Default to English, could be made configurable
        );
      }
    }

    return NextResponse.json({
      success: true,
      order,
      whatsappLink,
    });
  } catch (error) {
    console.error("Order update error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
