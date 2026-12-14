import { whiteLogo, watermarkLogo } from './brandAssets';

export function drawBrandHeader(doc, subtitle, reference) {
  const width = doc.internal.pageSize.getWidth();
  doc.setFillColor(43, 12, 25);
  doc.rect(0, 0, width, 48, 'F');
  // A crisp, very subtle watermark keeps the artwork sharp and preserves its natural proportions.
  doc.addImage(watermarkLogo, 'PNG', (width - 88) / 2, 116, 88, 64, undefined, 'FAST');
  doc.addImage(whiteLogo, 'PNG', 15, 9, 31, 23, undefined, 'FAST');
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(255, 248, 241);
  doc.text('GUL MUHAMMAD', 50, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(220, 197, 195);
  doc.text('SHOEMAKERS  |  EST. 1968', 50, 29);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(230, 190, 130);
  doc.text(subtitle.toUpperCase(), width - 16, 20, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(230, 220, 215);
  doc.text(String(reference || ''), width - 16, 28, { align: 'right' });
  doc.setTextColor(43, 12, 25);
}

export function addPdfFooter(
  doc,
  note = 'Gul Muhammad Shoemakers - Crafted with care. Made to be worn.',
) {
  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  doc.setDrawColor(225, 215, 208);
  doc.line(16, height - 18, width - 16, height - 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(125, 108, 108);
  doc.text(note, 16, height - 11);
  doc.text(`Page ${doc.internal.getNumberOfPages()}`, width - 16, height - 11, { align: 'right' });
}

export const pdfMoney = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
export const pdfDate = value =>
  value
    ? new Date(value).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Not recorded';
