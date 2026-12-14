import { Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { addPdfFooter, drawBrandHeader, pdfDate, pdfMoney } from '../utils/pdfBrand';

export default function ReceiptButton({ order }) {
  function downloadReceipt() {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const status = order.status || 'Pending';
    drawBrandHeader(doc, 'Official order receipt', order.id);
    let y = 61;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setCharSpace(1.6);
    doc.setTextColor(142, 112, 77);
    doc.text('PURCHASE CONFIRMATION', 16, y);
    doc.setCharSpace(0);
    y += 9;
    doc.setFont('times', 'bold');
    doc.setFontSize(25);
    doc.setTextColor(43, 12, 25);
    doc.text('Thank you for choosing us.', 16, y);
    y += 8;
    doc.setDrawColor(190, 151, 101);
    doc.setLineWidth(0.7);
    doc.line(16, y, 39, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 104, 104);
    doc.text('Please retain this document for your purchase and delivery records.', 16, y);
    y += 13;

    doc.setFillColor(249, 246, 242);
    doc.rect(16, y, pageWidth - 32, 23, 'F');
    doc.setDrawColor(226, 214, 201);
    doc.setLineWidth(0.25);
    doc.rect(16, y, pageWidth - 32, 23, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(142, 112, 77);
    doc.text('ORDER REFERENCE', 21, y + 7);
    doc.text('ORDER DATE', 83, y + 7);
    doc.text('CURRENT STATUS', 145, y + 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(43, 12, 25);
    doc.text(String(order.id || '-'), 21, y + 15);
    doc.setFont('helvetica', 'normal');
    doc.text(pdfDate(order.date), 83, y + 15);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(
      status.toLowerCase() === 'cancelled' ? 160 : 45,
      status.toLowerCase() === 'cancelled' ? 55 : 112,
      status.toLowerCase() === 'cancelled' ? 65 : 75,
    );
    doc.text(String(status).toUpperCase(), 145, y + 15);
    y += 34;

    const section = (title, x, top, lines) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(142, 112, 77);
      doc.text(title.toUpperCase(), x, top);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(43, 12, 25);
      lines.forEach((line, index) =>
        doc.text(String(line || '-'), x, top + 7 + index * 5, { maxWidth: 78 }),
      );
    };
    section('Customer details', 16, y, [
      order.name || 'Customer',
      order.email || '',
      order.phone || '',
    ]);
    section('Delivery details', 111, y, [
      order.address || 'Address not provided',
      [order.city, order.postalCode].filter(Boolean).join(' | '),
      'Pakistan',
    ]);
    y += 29;
    section('Payment information', 16, y, [
      order.paymentMethod || 'Not specified',
      `Payment status: ${
        order.paymentStatus ||
        (String(order.paymentMethod || '')
          .toLowerCase()
          .includes('cash')
          ? 'Payable on delivery'
          : 'Awaiting payment confirmation')
      }`,
      `Receipt generated: ${new Date().toLocaleString('en-PK')}`,
    ]);
    section('Delivery progress', 111, y, [
      status === 'Cancelled' ? 'This order has been cancelled.' : `Current stage: ${status}`,
      status === 'Delivered' ? 'Delivery completed.' : 'Status reflects the latest admin update.',
      'For assistance, contact the store.',
    ]);
    y += 29;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(142, 112, 77);
    doc.text('PURCHASE SUMMARY', 16, y);
    y += 6;
    doc.setFillColor(43, 12, 25);
    doc.rect(16, y, pageWidth - 32, 10, 'F');
    doc.setDrawColor(190, 151, 101);
    doc.setLineWidth(0.45);
    doc.line(16, y + 10, pageWidth - 16, y + 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(255, 248, 241);
    doc.text('PRODUCT / DETAILS', 20, y + 6);
    doc.text('QTY', 130, y + 6, { align: 'center' });
    doc.text('UNIT PRICE', 153, y + 6, { align: 'right' });
    doc.text('LINE TOTAL', pageWidth - 20, y + 6, { align: 'right' });
    y += 9;
    (order.items || []).forEach((item, index) => {
      if (y > 255) {
        addPdfFooter(doc);
        doc.addPage();
        drawBrandHeader(doc, 'Official order receipt', order.id);
        y = 60;
      }
      const qty = Number(item.qty || 1);
      const price = Number(item.price || 0);
      if (index % 2 === 0) {
        doc.setFillColor(249, 246, 243);
        doc.rect(16, y, pageWidth - 32, 15, 'F');
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(43, 12, 25);
      doc.text(String(item.name || 'Footwear'), 20, y + 6, { maxWidth: 92 });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(120, 104, 104);
      doc.text(`SKU: ${item.id || '-'}  |  Size: ${item.size || '-'}`, 20, y + 11, {
        maxWidth: 95,
      });
      doc.setTextColor(43, 12, 25);
      doc.setFontSize(8);
      doc.text(String(qty), 130, y + 8, { align: 'center' });
      doc.text(pdfMoney(price), 153, y + 8, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(pdfMoney(price * qty), pageWidth - 20, y + 8, { align: 'right' });
      y += 15;
    });
    if (y > 230) {
      addPdfFooter(doc);
      doc.addPage();
      drawBrandHeader(doc, 'Official order receipt', order.id);
      y = 61;
    }
    y += 7;
    const totals = [
      [
        'Subtotal',
        order.subtotal ??
          (order.items || []).reduce(
            (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
            0,
          ),
      ],
      [`Discount${order.coupon ? ` (${order.coupon})` : ''}`, -Number(order.discount || 0)],
      ['Delivery', Number(order.deliveryFee || 0)],
    ];
    totals.forEach(([label, amount]) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 86, 86);
      doc.text(label, pageWidth - 82, y);
      doc.setTextColor(43, 12, 25);
      doc.text(
        `${Number(amount) < 0 ? '-' : ''}${pdfMoney(Math.abs(Number(amount)))}`,
        pageWidth - 20,
        y,
        { align: 'right' },
      );
      y += 6;
    });
    doc.setDrawColor(43, 12, 25);
    doc.setLineWidth(0.6);
    doc.line(pageWidth - 85, y, pageWidth - 16, y);
    y += 8;
    doc.setDrawColor(190, 151, 101);
    doc.setLineWidth(0.8);
    doc.line(pageWidth - 85, y + 3, pageWidth - 16, y + 3);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(43, 12, 25);
    doc.text('TOTAL', pageWidth - 82, y + 10);
    doc.setFont('times', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(43, 12, 25);
    doc.text(pdfMoney(order.total), pageWidth - 20, y + 10, { align: 'right' });
    y += 20;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(120, 104, 104);
    doc.text(
      'This is an electronically generated receipt from Gul Muhammad Shoemakers. Please retain it for your purchase and delivery records.',
      16,
      Math.min(y, 275),
      { maxWidth: pageWidth - 32 },
    );
    addPdfFooter(doc);
    doc.save(
      `Gul-Muhammad-Receipt-${String(order.id || 'order').replace(/[^a-z0-9-]/gi, '-')}.pdf`,
    );
  }
  return (
    <button type="button" className="btn btn-light receipt-download" onClick={downloadReceipt}>
      <Download size={15} /> Download PDF receipt
    </button>
  );
}
