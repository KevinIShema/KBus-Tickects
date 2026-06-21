import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import PDFDocument = require("pdfkit");

export const commissionInvoicePdfInclude = Prisma.validator<Prisma.CommissionInvoiceInclude>()({
  operator: true,
  payments: {
    orderBy: { receivedAt: "asc" }
  },
  lines: {
    orderBy: { createdAt: "asc" },
    include: {
      ticket: true,
      booking: {
        include: {
          trip: {
            include: {
              route: true,
              bus: true
            }
          }
        }
      }
    }
  }
});

export type CommissionInvoicePdfData = Prisma.CommissionInvoiceGetPayload<{
  include: typeof commissionInvoicePdfInclude;
}>;

@Injectable()
export class CommissionInvoicePdfService {
  private formatRwf(value: number) {
    return `${value.toLocaleString("en-US")} RWF`;
  }

  private formatDate(value?: Date | null) {
    if (!value) return "N/A";
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Kigali",
      day: "2-digit",
      month: "short",
      year: "numeric"
    }).format(value);
  }

  private getStatusColor(status: string) {
    switch (status) {
      case "PAID":           return "#059669";
      case "OVERDUE":        return "#DC2626";
      case "PARTIALLY_PAID": return "#2563EB";
      case "CANCELLED":      return "#52525B";
      default:               return "#D97706";
    }
  }

  async generate(invoice: CommissionInvoicePdfData) {
    return new Promise<{ buffer: Buffer; filename: string }>((resolve, reject) => {
      const MARGIN        = 40;
      const FOOTER_HEIGHT = 30; // reserved at the bottom of every page
      const GAP           = 10; // standard vertical gap between sections

      const doc = new PDFDocument({
        size: "A4",
        margin: MARGIN,
        bufferPages: true,
        info: {
          Title:   `K-BUS Commission Invoice ${invoice.invoiceNumber}`,
          Author:  "K-BUS",
          Subject: "Operator Commission Invoice"
        }
      });

      const chunks: Buffer[] = [];
      doc.on("data",  (chunk) => chunks.push(Buffer.from(chunk)));
      doc.on("end",   () => resolve({ buffer: Buffer.concat(chunks), filename: `${invoice.invoiceNumber}.pdf` }));
      doc.on("error", reject);

      const pageW        = doc.page.width;
      const pageH        = doc.page.height;
      const contentWidth = pageW - MARGIN * 2;

      /** Usable bottom boundary before the footer zone */
      const bottomLimit = () => pageH - FOOTER_HEIGHT - 10;

      // ─── Sub-header drawn on pages 2+ ──────────────────────────────────────
      const drawSubHeader = () => {
        doc.rect(0, 0, pageW, 56).fill("#0F172A");
        doc.font("Helvetica-Bold").fontSize(14).fillColor("#10B981").text("K-BUS", MARGIN, 16);
        doc.font("Helvetica").fontSize(8.5).fillColor("#FFFFFF")
           .text(`${invoice.invoiceNumber} — continued`, MARGIN, 36);
      };

      /**
       * Ensure there is at least `needed` vertical pixels left on the current
       * page. If not, add a new page, draw the sub-header and reset y.
       */
      let y = 0;
      const ensureSpace = (needed: number): void => {
        if (y + needed > bottomLimit()) {
          doc.addPage();
          drawSubHeader();
          y = 70; // tight start — just below the 56 px sub-header
        }
      };

      // ═══════════════════════════════════════════════════════════════════════
      // PAGE 1 — FULL HEADER
      // ═══════════════════════════════════════════════════════════════════════
      doc.rect(0, 0, pageW, 106).fill("#0F172A");

      doc.font("Helvetica-Bold").fontSize(16).fillColor("#10B981").text("K-BUS",  MARGIN, 22);
      doc.font("Helvetica-Bold").fontSize(22).fillColor("#FFFFFF").text("COMMISSION INVOICE", MARGIN, 46);
      doc.font("Helvetica").fontSize(8.5).fillColor("#CBD5E1")
         .text("Platform commission on successful ticket sales", MARGIN, 78);

      // Status badge
      doc.roundedRect(pageW - 168, 26, 128, 26, 6).fill(this.getStatusColor(invoice.status));
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#FFFFFF")
         .text(invoice.status.replaceAll("_", " "), pageW - 168, 35, { width: 128, align: "center" });
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#FFFFFF")
         .text(invoice.invoiceNumber, pageW - 216, 70, { width: 176, align: "right" });

      y = 118;

      // ─── Info cards (Billed To + Invoice Details) ──────────────────────────
      const cardGap    = 12;
      const cardW      = (contentWidth - cardGap) / 2;
      const cardH      = 108;

      // Left card — Billed To
      doc.roundedRect(MARGIN, y, cardW, cardH, 8).fillAndStroke("#F8FAFC", "#CBD5E1");
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#64748B").text("BILLED TO", MARGIN + 12, y + 12);
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#0F172A")
         .text(invoice.operator.legalName, MARGIN + 12, y + 30, { width: cardW - 24 });
      doc.font("Helvetica").fontSize(8).fillColor("#334155")
         .text(`Trading name: ${invoice.operator.tradingName}`,         MARGIN + 12, y + 50)
         .text(`TIN: ${invoice.operator.tin}`,                          MARGIN + 12, y + 64)
         .text(`Phone: ${invoice.operator.phoneNumber ?? "N/A"}`,       MARGIN + 12, y + 78)
         .text(`Email: ${invoice.operator.email ?? "N/A"}`,             MARGIN + 12, y + 92, { width: cardW - 24 });

      // Right card — Invoice Details
      const detailX = MARGIN + cardW + cardGap;
      doc.roundedRect(detailX, y, cardW, cardH, 8).fillAndStroke("#F8FAFC", "#CBD5E1");
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor("#64748B").text("INVOICE DETAILS", detailX + 12, y + 12);
      doc.font("Helvetica").fontSize(8).fillColor("#334155")
         .text(`Invoice: ${invoice.invoiceNumber}`,                                                        detailX + 12, y + 32)
         .text(`Issued: ${this.formatDate(invoice.issuedAt ?? invoice.createdAt)}`,                        detailX + 12, y + 48)
         .text(`Due: ${this.formatDate(invoice.dueDate)}`,                                                 detailX + 12, y + 64)
         .text(`Period: ${this.formatDate(invoice.periodStart)} – ${this.formatDate(invoice.periodEnd)}`,  detailX + 12, y + 80, { width: cardW - 24 })
         .text(`Rate: ${Number(invoice.commissionRate)}%`,                                                 detailX + 12, y + 96);

      y += cardH + GAP;

      // ─── KPI summary strip ─────────────────────────────────────────────────
      const kpiGap = 8;
      const kpiW   = (contentWidth - kpiGap * 3) / 4;
      const kpiH   = 58;

      const kpis = [
        { label: "GROSS SALES", value: this.formatRwf(invoice.grossSalesRwf),       color: "#0F172A" },
        { label: "COMMISSION",  value: this.formatRwf(invoice.commissionAmountRwf),  color: "#D97706" },
        { label: "AMOUNT PAID", value: this.formatRwf(invoice.amountPaidRwf),        color: "#059669" },
        {
          label: "BALANCE DUE",
          value: this.formatRwf(invoice.outstandingAmountRwf),
          color: invoice.outstandingAmountRwf > 0 ? "#DC2626" : "#059669"
        }
      ];

      kpis.forEach((kpi, i) => {
        const x = MARGIN + i * (kpiW + kpiGap);
        doc.roundedRect(x, y, kpiW, kpiH, 6).fillAndStroke("#F8FAFC", "#CBD5E1");
        doc.font("Helvetica-Bold").fontSize(6.5).fillColor("#64748B").text(kpi.label, x + 8, y + 10, { width: kpiW - 16 });
        doc.font("Helvetica-Bold").fontSize(10.5).fillColor(kpi.color).text(kpi.value, x + 8, y + 30, { width: kpiW - 16 });
      });

      y += kpiH + GAP + 4;

      // ═══════════════════════════════════════════════════════════════════════
      // COMMISSION TABLE
      // ═══════════════════════════════════════════════════════════════════════
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#0F172A").text("Commission calculation", MARGIN, y);
      y += 18;

      // Column widths — must sum to contentWidth (515 for A4 with 40 px margins)
      const COL_W = [24, 86, 138, 66, 28, 84, 89]; // total = 515

      const drawTableHeader = () => {
        doc.rect(MARGIN, y, contentWidth, 26).fill("#0F172A");
        const HEADS = ["#", "REFERENCE", "ROUTE", "DEPARTURE", "PAX", "GROSS", "COMMISSION"];
        let x = MARGIN;
        HEADS.forEach((h, i) => {
          doc.font("Helvetica-Bold").fontSize(6.5).fillColor("#FFFFFF")
             .text(h, x + 3, y + 9, { width: COL_W[i] - 6, align: i >= 4 ? "right" : "left" });
          x += COL_W[i];
        });
        y += 26;
      };

      drawTableHeader();

      const ROW_H = 30;
      invoice.lines.forEach((line, idx) => {
        // Page-break inside table
        if (y + ROW_H > bottomLimit()) {
          doc.addPage();
          drawSubHeader();
          y = 70;
          drawTableHeader();
        }

        const ref   = line.booking?.bookingNumber ?? line.booking?.bookingRef ?? "N/A";
        const route = line.booking
          ? `${line.booking.trip.route.origin} – ${line.booking.trip.route.destination}`
          : "N/A";

        if (idx % 2 === 0) doc.rect(MARGIN, y, contentWidth, ROW_H).fill("#F8FAFC");
        doc.rect(MARGIN, y, contentWidth, ROW_H).lineWidth(0.4).strokeColor("#E2E8F0").stroke();

        const cells = [
          String(idx + 1),
          ref,
          route,
          this.formatDate(line.booking?.trip.departureTime),
          String(line.booking?.passengerCount ?? 0),
          this.formatRwf(line.fareAmountRwf),
          this.formatRwf(line.commissionAmountRwf)
        ];

        let x = MARGIN;
        cells.forEach((cell, ci) => {
          doc.font("Helvetica").fontSize(7).fillColor("#334155").text(cell, x + 3, y + 9, {
            width:    COL_W[ci] - 6,
            height:   ROW_H - 12,
            ellipsis: true,
            align:    ci >= 4 ? "right" : "left"
          });
          x += COL_W[ci];
        });

        y += ROW_H;
      });

      // ═══════════════════════════════════════════════════════════════════════
      // TOTALS BLOCK
      // ═══════════════════════════════════════════════════════════════════════
      const TOTALS_H = 106;
      const TOTALS_W = 262;

      ensureSpace(GAP + TOTALS_H);
      y += GAP;

      const totalsX = pageW - MARGIN - TOTALS_W;
      doc.roundedRect(totalsX, y, TOTALS_W, TOTALS_H, 8).fillAndStroke("#F8FAFC", "#CBD5E1");

      const totals: [string, string][] = [
        ["Gross ticket sales",                             this.formatRwf(invoice.grossSalesRwf)],
        [`K-BUS commission (${Number(invoice.commissionRate)}%)`, this.formatRwf(invoice.commissionAmountRwf)],
        ["Amount paid",                                    this.formatRwf(invoice.amountPaidRwf)],
        ["Balance due",                                    this.formatRwf(invoice.outstandingAmountRwf)]
      ];

      totals.forEach(([label, value], i) => {
        const rowY       = y + 12 + i * 22;
        const isFinal    = i === totals.length - 1;
        const finalColor = invoice.outstandingAmountRwf > 0 ? "#DC2626" : "#059669";
        doc
          .font(isFinal ? "Helvetica-Bold" : "Helvetica")
          .fontSize(isFinal ? 9.5 : 8.5)
          .fillColor(isFinal ? finalColor : "#334155")
          .text(label, totalsX + 12, rowY, { width: 132 });
        doc.text(value, totalsX + 142, rowY, { width: 108, align: "right" });
      });

      y += TOTALS_H;

      // ═══════════════════════════════════════════════════════════════════════
      // RECORDED PAYMENTS
      // ═══════════════════════════════════════════════════════════════════════
      if (invoice.payments.length > 0) {
        const PAYMENT_ROW_H = 28;
        const sectionH      = 22 + invoice.payments.length * (PAYMENT_ROW_H + 4);

        ensureSpace(GAP + sectionH);
        y += GAP;

        doc.font("Helvetica-Bold").fontSize(10.5).fillColor("#0F172A").text("Recorded payments", MARGIN, y);
        y += 16;

        invoice.payments.forEach((payment) => {
          doc.roundedRect(MARGIN, y, contentWidth, PAYMENT_ROW_H, 5).fillAndStroke("#F8FAFC", "#E2E8F0");
          doc.font("Helvetica-Bold").fontSize(8).fillColor("#059669")
             .text(this.formatRwf(payment.amountRwf), MARGIN + 8, y + 8, { width: 100 });
          doc.font("Helvetica").fontSize(7.5).fillColor("#475569")
             .text(
               `${payment.method} | ${payment.reference ?? "No reference"} | ${this.formatDate(payment.receivedAt)}`,
               MARGIN + 112,
               y + 8,
               { width: contentWidth - 120 }
             );
          y += PAYMENT_ROW_H + 4;
        });
      }

      // ═══════════════════════════════════════════════════════════════════════
      // INVOICE NOTES
      // ═══════════════════════════════════════════════════════════════════════
      if (invoice.notes) {
        // Measure note text height before deciding whether to break
        const noteH = doc.heightOfString(invoice.notes, { width: contentWidth }) + 32;
        ensureSpace(GAP + noteH);
        y += GAP;

        doc.font("Helvetica-Bold").fontSize(10).fillColor("#0F172A").text("Invoice notes", MARGIN, y);
        y += 16;
        doc.font("Helvetica").fontSize(8.5).fillColor("#475569").text(invoice.notes, MARGIN, y, { width: contentWidth });
        y += doc.heightOfString(invoice.notes, { width: contentWidth });
      }

      // ═══════════════════════════════════════════════════════════════════════
      // PAYMENT INSTRUCTIONS NOTICE
      // ═══════════════════════════════════════════════════════════════════════
      const noticeText  = `Use ${invoice.invoiceNumber} as your payment reference. Contact K-BUS for the approved MoMo or bank payment details.`;
      const noticeTextH = doc.heightOfString(noticeText, { width: contentWidth - 28 });
      const NOTICE_H    = noticeTextH + 36; // padding top (12) + label (14) + gap (10)

      ensureSpace(GAP + NOTICE_H);
      y += GAP;

      doc.roundedRect(MARGIN, y, contentWidth, NOTICE_H, 8).fillAndStroke("#ECFDF5", "#10B981");
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#047857").text("Payment instructions", MARGIN + 14, y + 12);
      doc.font("Helvetica").fontSize(8.5).fillColor("#065F46")
         .text(noticeText, MARGIN + 14, y + 30, { width: contentWidth - 28 });

      // ═══════════════════════════════════════════════════════════════════════
      // POST-PROCESSING — draw footers on every buffered page
      // ═══════════════════════════════════════════════════════════════════════
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        const footerY = pageH - 26;

        doc.moveTo(MARGIN, footerY - 6)
           .lineTo(pageW - MARGIN, footerY - 6)
           .lineWidth(0.5).strokeColor("#CBD5E1").stroke();

        doc.font("Helvetica").fontSize(6.8).fillColor("#64748B")
           .text(`K-BUS Commission Invoice ${invoice.invoiceNumber}`, MARGIN, footerY, { width: contentWidth / 2 });
        doc.text(`Page ${i + 1} of ${range.count}`, MARGIN + contentWidth / 2, footerY, {
          width: contentWidth / 2,
          align: "right"
        });
      }

      doc.end();
    });
  }
}