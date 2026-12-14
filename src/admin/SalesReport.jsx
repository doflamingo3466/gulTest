import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { addPdfFooter, drawBrandHeader, pdfMoney } from '../utils/pdfBrand';
import { revenueOrders } from '../utils/revenue';

const dateKey = date =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const startOfWeek = date => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
  return copy;
};
const money = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;

export default function SalesReport({ orders = [], users = [] }) {
  const [period, setPeriod] = useState('month');
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
  const range = useMemo(() => {
    const date = new Date(`${selectedDate}T12:00:00`);
    const start = new Date(date);
    const end = new Date(date);
    if (period === 'day') {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }
    if (period === 'week') {
      start.setTime(startOfWeek(date).getTime());
      end.setTime(start.getTime());
      end.setDate(end.getDate() + 7);
      end.setMilliseconds(-1);
    }
    if (period === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(end.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
    }
    return { start, end };
  }, [period, selectedDate]);
  const reportOrders = useMemo(
    () =>
      orders.filter(order => {
        const date = new Date(order.date);
        return !Number.isNaN(date.getTime()) && date >= range.start && date <= range.end;
      }),
    [orders, range],
  );
  const completedOrders = revenueOrders(reportOrders);
  const revenue = completedOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const discounts = completedOrders.reduce((sum, order) => sum + Number(order.discount || 0), 0);
  const units = completedOrders.reduce(
    (sum, order) =>
      sum + (order.items || []).reduce((count, item) => count + Number(item.qty || 1), 0),
    0,
  );
  const average = completedOrders.length ? revenue / completedOrders.length : 0;
  const paymentMix = ['Cash on Delivery', 'Advance Payment'].map(method => ({
    method,
    count: completedOrders.filter(
      order => String(order.paymentMethod || '').toLowerCase() === method.toLowerCase(),
    ).length,
  }));
  const statusMix = ['Pending', 'Confirmed', 'In Lasting', 'Shipped', 'Delivered', 'Cancelled']
    .map(status => ({
      status,
      count: reportOrders.filter(
        order => String(order.status || 'Pending').toLowerCase() === status.toLowerCase(),
      ).length,
    }))
    .filter(item => item.count);
  const productMix = Object.values(
    completedOrders
      .flatMap(order => order.items || [])
      .reduce((result, item) => {
        const key = item.id || item.name || 'product';
        result[key] ||= { name: item.name || 'Footwear', quantity: 0, sales: 0 };
        result[key].quantity += Number(item.qty || 1);
        result[key].sales += Number(item.price || 0) * Number(item.qty || 1);
        return result;
      }, {}),
  )
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
  const rangeLabel = `${range.start.toLocaleDateString('en-PK')} — ${range.end.toLocaleDateString('en-PK')}`;

  function downloadReport() {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const width = doc.internal.pageSize.getWidth();
    drawBrandHeader(doc, `${period} business report`, rangeLabel);
    let y = 62;
    doc.setFont('times', 'bold');
    doc.setFontSize(21);
    doc.setTextColor(43, 12, 25);
    doc.text('Sales & operations summary', 16, y);
    y += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 104, 104);
    doc.text(`Reporting period: ${rangeLabel}`, 16, y);
    y += 13;
    const metrics = [
      ['NET SALES', money(revenue)],
      ['ORDERS', String(completedOrders.length)],
      ['AVERAGE ORDER', money(average)],
      ['UNITS SOLD', String(units)],
    ];
    const gap = 3;
    const cardWidth = (width - 32 - gap * 3) / 4;
    metrics.forEach(([label, value], index) => {
      const x = 16 + index * (cardWidth + gap);
      doc.setFillColor(247, 242, 237);
      doc.roundedRect(x, y, cardWidth, 23, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6);
      doc.setTextColor(142, 112, 77);
      doc.text(label, x + 3, y + 7);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(43, 12, 25);
      doc.text(value, x + 3, y + 16, { maxWidth: cardWidth - 6 });
    });
    y += 34;
    const heading = text => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(43, 12, 25);
      doc.text(text, 16, y);
      y += 7;
    };
    const line = (left, right) => {
      doc.setDrawColor(232, 224, 218);
      doc.line(16, y + 2, width - 16, y + 2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(70, 57, 57);
      doc.text(left, 16, y);
      doc.text(String(right), width - 16, y, { align: 'right' });
      y += 8;
    };
    heading('FINANCIAL BREAKDOWN');
    line('Discounts granted', money(discounts));
    line(
      'Cancelled orders (excluded from net sales)',
      String(statusMix.find(item => item.status === 'Cancelled')?.count || 0),
    );
    line('Registered customer accounts', String(users.length));
    y += 5;
    heading('ORDER STATUS');
    statusMix.forEach(item => line(item.status, `${item.count} orders`));
    y += 5;
    heading('PAYMENT METHOD MIX');
    paymentMix.forEach(item => line(item.method, `${item.count} orders`));
    y += 5;
    heading('TOP SELLING PRODUCTS');
    if (!productMix.length) line('No product sales in this period', '—');
    productMix.forEach(item => line(`${item.name} · ${item.quantity} units`, money(item.sales)));
    y += 5;
    heading('REPORT NOTES');
    [
      'Net sales include delivered Cash on Delivery orders and Advance Payment orders marked Paid.',
      'Pending, cancelled and unpaid advance orders are excluded from net sales.',
      'Payment methods reflect customer selections; no payment gateway is connected.',
      'Figures are calculated from orders stored in this browser and are not accounting statements.',
    ].forEach(note => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 86, 86);
      const lines = doc.splitTextToSize(`• ${note}`, width - 32);
      if (y + lines.length * 4 > 275) {
        addPdfFooter(doc);
        doc.addPage();
        drawBrandHeader(doc, `${period} business report`, rangeLabel);
        y = 60;
      }
      doc.text(lines, 16, y);
      y += lines.length * 4 + 2;
    });
    addPdfFooter(doc, 'Confidential store report · Gul Muhammad Shoemakers');
    doc.save(`Gul-Muhammad-${period}-Report-${selectedDate}.pdf`);
  }

  function downloadCsv() {
    const rows = [
      [
        'Order ID',
        'Date',
        'Customer',
        'Email',
        'Status',
        'Payment method',
        'Items',
        'Discount PKR',
        'Total PKR',
      ],
      ...reportOrders.map(order => [
        order.id,
        order.date,
        order.name,
        order.email,
        order.status,
        order.paymentMethod,
        (order.items || []).reduce((sum, item) => sum + Number(item.qty || 1), 0),
        Number(order.discount || 0),
        Number(order.total || 0),
      ]),
    ];
    // Neutralize spreadsheet formulas in user-controlled text fields before exporting.
    const safeCell = value => {
      const raw = String(value ?? '');
      const guarded = /^[\s]*[=+@\-]/.test(raw) ? `'${raw}` : raw;
      return `"${guarded.replace(/"/g, '""')}"`;
    };
    const csv = rows.map(row => row.map(safeCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Gul-Muhammad-${period}-Orders-${selectedDate}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="admin-panel sales-report-panel">
      <div className="panel-heading sales-report-heading">
        <div>
          <span className="eyebrow">MANAGEMENT REPORTS</span>
          <h2>Sales & business report</h2>
          <p>Review a day, week or month of store activity.</p>
        </div>
        <div className="report-actions">
          <button className="btn btn-dark" type="button" onClick={downloadReport}>
            <Download size={15} /> Download PDF report
          </button>
          <button className="btn btn-light" type="button" onClick={downloadCsv}>
            <FileSpreadsheet size={15} /> Export CSV
          </button>
        </div>
      </div>
      <div className="report-filters">
        <label>
          Report period
          <select value={period} onChange={event => setPeriod(event.target.value)}>
            <option value="day">Daily</option>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>
        </label>
        <label>
          Choose date
          <input
            type="date"
            value={selectedDate}
            max={dateKey(new Date())}
            onChange={event => {
              if (event.target.value) setSelectedDate(event.target.value);
            }}
          />
        </label>
        <span>{rangeLabel}</span>
      </div>
      <div className="report-metrics">
        <article>
          <small>NET SALES</small>
          <b>{money(revenue)}</b>
          <span>Delivered COD + paid advance orders</span>
        </article>
        <article>
          <small>ORDERS</small>
          <b>{completedOrders.length}</b>
          <span>{reportOrders.length - completedOrders.length} excluded from revenue</span>
        </article>
        <article>
          <small>AVERAGE ORDER VALUE</small>
          <b>{money(average)}</b>
          <span>Net sales ÷ orders</span>
        </article>
        <article>
          <small>UNITS SOLD</small>
          <b>{units}</b>
          <span>{money(discounts)} discounts granted</span>
        </article>
      </div>
      <div className="report-detail-grid">
        <div>
          <h3>Order status</h3>
          {statusMix.length ? (
            statusMix.map(item => (
              <p key={item.status}>
                <span>{item.status}</span>
                <b>{item.count}</b>
              </p>
            ))
          ) : (
            <small>No orders in this period.</small>
          )}
        </div>
        <div>
          <h3>Payment methods</h3>
          {paymentMix.map(item => (
            <p key={item.method}>
              <span>{item.method}</span>
              <b>{item.count}</b>
            </p>
          ))}
        </div>
        <div>
          <h3>Top products</h3>
          {productMix.length ? (
            productMix.map(item => (
              <p key={item.name}>
                <span>
                  {item.name} · {item.quantity} units
                </span>
                <b>{money(item.sales)}</b>
              </p>
            ))
          ) : (
            <small>No product sales in this period.</small>
          )}
        </div>
      </div>
    </section>
  );
}
