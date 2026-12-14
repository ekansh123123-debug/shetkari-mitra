import { jsPDF } from 'jspdf';

export interface ReceiptBookingData {
  booking_code: string;
  farmer_name: string;
  worker_name: string;
  work_type_label: string;
  work_location: string;
  work_village: string;
  start_date: string;
  end_date: string;
  num_days: number;
  num_workers: number;
  working_hours_per_day: number;
  daily_wage_snapshot: number;
  transport_charge_snapshot: number;
  additional_charges: number;
  total_amount: number;
  status: string;
  payment_method?: string;
  payment_status?: string;
  upi_reference?: string;
}

export function downloadBookingReceiptPdf(booking: ReceiptBookingData) {
  // Render receipt onto high-DPI HTML5 canvas so Marathi/Hindi Devanagari glyphs render cleanly in the PDF
  const canvas = document.createElement('canvas');
  const scale = 2;
  const width = 760;
  const height = 980;
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Header band
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, width, 128);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SHETKARI MITRA | शेतकरी मित्र', 40, 56);

  ctx.font = '16px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#dcfce7';
  ctx.fillText('Official Agricultural Labour Booking Receipt / बुकिंग पावती', 40, 92);

  // Booking ID Pill
  ctx.fillStyle = '#f0fdf4';
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 2;
  ctx.fillRect(40, 154, width - 80, 64);
  ctx.strokeRect(40, 154, width - 80, 64);

  ctx.fillStyle = '#166534';
  ctx.font = 'bold 20px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(`Booking ID: ${booking.booking_code}`, 60, 193);

  ctx.textAlign = 'right';
  ctx.fillText(`Status: ${String(booking.status).toUpperCase()}`, width - 60, 193);
  ctx.textAlign = 'left';

  // Rows helper
  let y = 260;
  const drawRow = (label: string, value: string, boldValue = false) => {
    ctx.fillStyle = '#475569';
    ctx.font = '16px "Noto Sans Devanagari", sans-serif';
    ctx.fillText(label, 48, y);

    ctx.fillStyle = '#0f172a';
    ctx.font = boldValue ? 'bold 17px "Noto Sans Devanagari", sans-serif' : '16px "Noto Sans Devanagari", sans-serif';
    ctx.fillText(value, 280, y);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, y + 14);
    ctx.lineTo(width - 40, y + 14);
    ctx.stroke();
    y += 42;
  };

  drawRow('Farmer / शेतकरी:', booking.farmer_name, true);
  drawRow('Worker / मजूर:', booking.worker_name, true);
  drawRow('Work Type / कामाचा प्रकार:', booking.work_type_label);
  drawRow('Work Village / गाव:', booking.work_village);
  drawRow('Farm Location / ठिकाण:', booking.work_location);
  drawRow('Dates / तारखा:', `${booking.start_date}  to  ${booking.end_date} (${booking.num_days} days)`);
  drawRow('Workers & Hours:', `${booking.num_workers} worker(s) × ${booking.working_hours_per_day} hrs/day`);

  y += 16;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(40, y - 24, width - 80, 230);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(40, y - 24, width - 80, 230);

  ctx.fillStyle = '#15803d';
  ctx.font = 'bold 18px "Noto Sans Devanagari", sans-serif';
  ctx.fillText('Payment & Wage Breakdown / मजुरी तपशील', 56, y + 4);
  y += 40;

  const labourCost = booking.daily_wage_snapshot * booking.num_days * booking.num_workers;
  const drawMoneyRow = (label: string, val: string, isTotal = false) => {
    ctx.fillStyle = isTotal ? '#14532d' : '#334155';
    ctx.font = isTotal ? 'bold 21px "Noto Sans Devanagari", sans-serif' : '16px "Noto Sans Devanagari", sans-serif';
    ctx.fillText(label, 56, y);
    ctx.textAlign = 'right';
    ctx.fillText(val, width - 56, y);
    ctx.textAlign = 'left';
    y += isTotal ? 42 : 34;
  };

  drawMoneyRow(
    `Labour (${booking.num_days}d × ${booking.num_workers}w × ₹${booking.daily_wage_snapshot}):`,
    `₹ ${labourCost.toLocaleString('en-IN')}`
  );
  drawMoneyRow('Transportation Charges:', `₹ ${booking.transport_charge_snapshot.toLocaleString('en-IN')}`);
  drawMoneyRow('Additional Charges:', `₹ ${booking.additional_charges.toLocaleString('en-IN')}`);
  drawMoneyRow('Total Estimated Amount / एकूण रक्कम:', `₹ ${booking.total_amount.toLocaleString('en-IN')}`, true);

  y += 28;
  drawRow(
    'Payment Method & Status:',
    `${(booking.payment_method || 'cash').toUpperCase()} — ${(booking.payment_status || 'pending').toUpperCase()}${
      booking.upi_reference ? ` (Ref: ${booking.upi_reference})` : ''
    }`
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '14px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    `Generated on ${new Date().toLocaleString('en-IN')} • Shetkari Mitra — योग्य मजूर, योग्य काम, सोपी बुकिंग!`,
    40,
    height - 42
  );

  const imgData = canvas.toDataURL('image/png');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pdfWidth = doc.internal.pageSize.getWidth();
  const pdfHeight = (height / width) * pdfWidth;
  doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
  doc.save(`${booking.booking_code}-ShetkariMitra-Receipt.pdf`);
}
