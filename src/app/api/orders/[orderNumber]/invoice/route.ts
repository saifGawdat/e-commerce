import { NextRequest, NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import prisma from "@/lib/prisma";

interface Params {
  params: Promise<{ orderNumber: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { orderNumber } = await params;

    if (!orderNumber) {
      return NextResponse.json(
        { error: "Order number is required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // Create PDF
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Colors (green & white theme)
    const primaryColor: [number, number, number] = [22, 163, 74]; // #16a34a
    const darkColor: [number, number, number] = [31, 31, 31];
    const grayColor: [number, number, number] = [107, 114, 128];

    // Header - Company Info
    doc.setFontSize(28);
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "bold");
    doc.text("FEMLURA", 20, 25);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...grayColor);
    doc.text("The Art of Elegance", 20, 32);

    // Invoice Title
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", pageWidth - 20, 25, { align: "right" });

    // Order Number
    doc.setFontSize(11);
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "normal");
    doc.text(`Order: ${order.orderNumber}`, pageWidth - 20, 35, { align: "right" });
    doc.text(
      `Date: ${new Date(order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`,
      pageWidth - 20,
      42,
      { align: "right" }
    );

    // Divider Line
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(20, 50, pageWidth - 20, 50);

    // Bill To Section
    let yPos = 62;
    doc.setFontSize(11);
    doc.setTextColor(...primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("BILL TO", 20, yPos);

    yPos += 8;
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(order.shippingName, 20, yPos);
    yPos += 5;
    if (order.shippingPhone) {
      doc.text(order.shippingPhone, 20, yPos);
      yPos += 5;
    }
    // Use user email or guest email
    const customerEmail = order.user?.email || order.guestEmail;
    if (customerEmail) {
      doc.text(customerEmail, 20, yPos);
      yPos += 5;
    }

    // Ship To Section
    yPos = 62;
    doc.setFontSize(11);
    doc.setTextColor(...primaryColor);
    doc.setFont("helvetica", "bold");
    doc.text("SHIP TO", pageWidth / 2, yPos);

    yPos += 8;
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(order.shippingName, pageWidth / 2, yPos);
    yPos += 5;
    if (order.shippingStreet) {
      doc.text(order.shippingStreet, pageWidth / 2, yPos);
      yPos += 5;
    }
    doc.text(`${order.shippingCity}, ${order.shippingGov}`, pageWidth / 2, yPos);

    // Items Table
    const tableStartY = 100;

    const tableData = order.items.map((item) => [
      item.name,
      item.size || "-",
      item.quantity.toString(),
      `E£${Number(item.price).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      `E£${(Number(item.price) * item.quantity).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
    ]);

    autoTable(doc, {
      startY: tableStartY,
      head: [["Item", "Size", "Qty", "Unit Price", "Total"]],
      body: tableData,
      theme: "plain",
      headStyles: {
        fillColor: [245, 245, 245],
        textColor: darkColor,
        fontStyle: "bold",
        fontSize: 10,
        cellPadding: 4,
      },
      bodyStyles: {
        textColor: darkColor,
        fontSize: 10,
        cellPadding: 4,
      },
      columnStyles: {
        0: { cellWidth: 70 },
        1: { cellWidth: 25, halign: "center" },
        2: { cellWidth: 20, halign: "center" },
        3: { cellWidth: 35, halign: "right" },
        4: { cellWidth: 35, halign: "right" },
      },
      margin: { left: 20, right: 20 },
      tableLineColor: [229, 231, 235],
      tableLineWidth: 0.1,
    });

    // Get the final Y position after the table
    const finalY = (doc as any).lastAutoTable.finalY + 15;

    // Summary Section
    const summaryX = pageWidth - 90;
    let summaryY = finalY;

    // Summary Box Background
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(summaryX - 10, summaryY - 5, 80, 55, 3, 3, "F");

    doc.setFontSize(10);
    doc.setTextColor(...grayColor);
    doc.setFont("helvetica", "normal");

    // Subtotal
    doc.text("Subtotal:", summaryX, summaryY);
    doc.setTextColor(...darkColor);
    doc.text(
      `E£${Number(order.subtotal).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      pageWidth - 20,
      summaryY,
      { align: "right" }
    );

    // Discount (if any)
    if (Number(order.discountAmount) > 0) {
      summaryY += 8;
      doc.setTextColor(34, 197, 94); // Green
      doc.text("Discount:", summaryX, summaryY);
      doc.text(
        `-E£${Number(order.discountAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
        pageWidth - 20,
        summaryY,
        { align: "right" }
      );
    }

    // Shipping
    summaryY += 8;
    doc.setTextColor(...grayColor);
    doc.text("Shipping:", summaryX, summaryY);
    doc.setTextColor(...darkColor);
    doc.text(
      Number(order.shippingFee) === 0
        ? "Free"
        : `E£${Number(order.shippingFee).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      pageWidth - 20,
      summaryY,
      { align: "right" }
    );

    // Total
    summaryY += 12;
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.3);
    doc.line(summaryX - 5, summaryY - 5, pageWidth - 15, summaryY - 5);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...primaryColor);
    doc.text("Total:", summaryX, summaryY);
    doc.text(
      `E£${Number(order.total).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      pageWidth - 20,
      summaryY,
      { align: "right" }
    );

    // Payment Info
    summaryY += 15;
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...grayColor);

    const paymentMethodText =
      order.paymentMethod === "CASH_ON_DELIVERY"
        ? "Cash on Delivery"
        : order.paymentMethod === "WHATSAPP"
        ? "WhatsApp"
        : order.paymentMethod === "PAYMOB"
        ? "Online Payment"
        : order.paymentMethod;

    doc.text(`Payment Method: ${paymentMethodText}`, summaryX - 5, summaryY);

    const paymentStatusText =
      order.paymentStatus === "PAID"
        ? "Paid"
        : order.paymentStatus === "PENDING"
        ? "Pending"
        : order.paymentStatus === "FAILED"
        ? "Failed"
        : order.paymentStatus === "REFUNDED"
        ? "Refunded"
        : order.paymentStatus;

    doc.text(`Payment Status: ${paymentStatusText}`, summaryX - 5, summaryY + 5);

    // Footer
    const footerY = doc.internal.pageSize.getHeight() - 20;

    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.3);
    doc.line(20, footerY - 10, pageWidth - 20, footerY - 10);

    doc.setFontSize(9);
    doc.setTextColor(...grayColor);
    doc.setFont("helvetica", "normal");
    doc.text("Thank you for shopping with Femlura!", pageWidth / 2, footerY, {
      align: "center",
    });
    doc.text(
      "For questions about this invoice, please contact support@femlura.com",
      pageWidth / 2,
      footerY + 5,
      { align: "center" }
    );

    // Generate PDF buffer
    const pdfBuffer = doc.output("arraybuffer");

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Femlura-Invoice-${order.orderNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating invoice:", error);
    return NextResponse.json(
      { error: "Failed to generate invoice" },
      { status: 500 }
    );
  }
}
