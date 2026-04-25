const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

let transporter;

const getTransporter = async () => {
  if (transporter) return transporter;

  // Prefer Environment Variables for Real SMTP
  if (process.env.SMTP_USER && process.env.SMTP_USER !== 'your-email@gmail.com') {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT == 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('🚀 Real SMTP Transporter Ready');
    return transporter;
  }

  // Fallback to Ethereal for testing
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('✅ Ethereal Email Transporter Ready (Fallback)');
    return transporter;
  } catch (error) {
    console.error('Email Setup failed', error);
  }
};

const drawLine = (doc, y) => {
  doc.moveTo(50, y).lineTo(545, y).strokeColor('#334155').lineWidth(0.5).stroke();
};

const row = (doc, label, value, y, bold = false, color = '#cbd5e1') => {
  doc.fontSize(10).fillColor(color).font(bold ? 'Helvetica-Bold' : 'Helvetica')
     .text(label, 50, y)
     .text(value, 0, y, { align: 'right', width: 495 });
};

const sendInvoiceEmail = async (booking, user, payment, vehicle) => {
  try {
    const t = await getTransporter();
    if (!t) return;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));

    // ── Background ──────────────────────────────────────────────
    doc.rect(0, 0, 595, 120).fill('#0f172a');

    // ── Header ──────────────────────────────────────────────────
    doc.fontSize(26).fillColor('#f97316').font('Helvetica-Bold').text('DriveEase', 50, 38);
    doc.fontSize(9).fillColor('#94a3b8').font('Helvetica').text('Premium Vehicle Rentals | India', 50, 70);
    doc.fontSize(9).fillColor('#64748b').text('GSTIN: 29AADCD1234F1Z5 (Demo)', 50, 82);

    doc.fontSize(20).fillColor('#ffffff').font('Helvetica-Bold').text('TAX INVOICE', 0, 45, { align: 'right', width: 545 });
    doc.fontSize(9).fillColor('#94a3b8').font('Helvetica')
       .text(`Invoice No: DE-${booking._id.toString().slice(-8).toUpperCase()}`, 0, 68, { align: 'right', width: 545 })
       .text(`Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, 0, 80, { align: 'right', width: 545 });

    // ── Bill To ──────────────────────────────────────────────────
    let y = 135;
    doc.fontSize(8).fillColor('#64748b').font('Helvetica-Bold').text('BILL TO', 50, y);
    doc.fontSize(11).fillColor('#1e293b').font('Helvetica-Bold').text(user.name, 50, y + 14);
    doc.fontSize(9).fillColor('#475569').font('Helvetica').text(user.email, 50, y + 28);

    // Trip info
    doc.fontSize(8).fillColor('#64748b').font('Helvetica-Bold').text('BOOKING DETAILS', 320, y);
    const tripLabels = { local: 'Local', outstation: 'Outstation', oneway: 'One-Way' };
    const details = [
      ['Vehicle', vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'N/A'],
      ['Pickup', new Date(booking.startDate).toLocaleDateString('en-IN')],
      ['Return', new Date(booking.endDate).toLocaleDateString('en-IN')],
      ['Trip Type', tripLabels[booking.tripType] || 'Local'],
      ['Status', payment?.status?.toUpperCase() || 'PAID'],
    ];
    details.forEach(([label, val], i) => {
      doc.fontSize(9).fillColor('#64748b').font('Helvetica').text(label + ':', 320, y + 14 + i * 14)
         .fillColor('#1e293b').font('Helvetica-Bold').text(val, 430, y + 14 + i * 14);
    });

    // ── Line Items Table ─────────────────────────────────────────
    y = 248;
    doc.rect(50, y, 495, 24).fill('#0f172a');
    doc.fontSize(9).fillColor('#94a3b8').font('Helvetica-Bold')
       .text('DESCRIPTION', 60, y + 8)
       .text('AMOUNT', 0, y + 8, { align: 'right', width: 535 });

    y += 30;
    const days = Math.ceil((new Date(booking.endDate) - new Date(booking.startDate)) / 86400000);
    const baseRental = booking.baseAmount - (booking.driverCharge || 0)
                       - (booking.addOns || []).reduce((s, a) => s + a.price, 0);

    const lineItems = [
      [`${vehicle?.make || ''} ${vehicle?.model || ''} Rental × ${days} days`, `₹${baseRental.toFixed(2)}`],
    ];

    if (booking.addOns && booking.addOns.length > 0) {
      booking.addOns.forEach(addon => lineItems.push([`Add-on: ${addon.name}`, `₹${addon.price.toFixed(2)}`]));
    }
    if (booking.driverRequired) {
      lineItems.push([`Driver Hire × ${days} days`, `₹${(booking.driverCharge || 0).toFixed(2)}`]);
    }
    if (booking.tripType !== 'local') {
      lineItems.push([`${tripLabels[booking.tripType]} Surcharge`, 'Included in base']);
    }

    lineItems.forEach(([desc, amt]) => {
      doc.fontSize(9).fillColor('#334155').font('Helvetica').text(desc, 60, y)
         .text(amt, 0, y, { align: 'right', width: 535 });
      y += 18;
    });

    // ── Totals ──────────────────────────────────────────────────
    y += 5;
    drawLine(doc, y); y += 10;

    if (booking.discountAmount > 0) {
      row(doc, 'Discount Applied', `-₹${booking.discountAmount.toFixed(2)}`, y, false, '#16a34a');
      y += 16;
    }

    row(doc, 'Taxable Amount', `₹${booking.baseAmount.toFixed(2)}`, y); y += 16;
    row(doc, 'CGST @ 9%', `₹${(booking.gstAmount / 2).toFixed(2)}`, y); y += 16;
    row(doc, 'SGST @ 9%', `₹${(booking.gstAmount / 2).toFixed(2)}`, y); y += 16;

    drawLine(doc, y + 4); y += 12;
    doc.rect(50, y, 495, 30).fill('#0f172a');
    doc.fontSize(12).fillColor('#f97316').font('Helvetica-Bold')
       .text('TOTAL AMOUNT PAID', 60, y + 9)
       .text(`₹${booking.totalPrice.toFixed(2)}`, 0, y + 9, { align: 'right', width: 535 });

    // ── Footer ──────────────────────────────────────────────────
    y += 55;
    doc.fontSize(8).fillColor('#94a3b8').font('Helvetica')
       .text('Thank you for choosing DriveEase! Safe travels.', 50, y, { align: 'center', width: 495 })
       .text('This is a computer-generated invoice. No signature required.', 50, y + 12, { align: 'center', width: 495 });

    doc.end();

    const pdfBuffer = await new Promise((resolve) => {
      doc.on('end', () => resolve(Buffer.concat(buffers)));
    });

    const info = await t.sendMail({
      from: '"DriveEase Billing" <billing@driveease.com>',
      to: user.email,
      subject: `DriveEase Tax Invoice — Booking #${booking._id.toString().slice(-6).toUpperCase()}`,
      html: `
        <div style="font-family:sans-serif;max-width:500px;margin:auto;background:#0f172a;color:#f1f5f9;border-radius:12px;overflow:hidden">
          <div style="background:#f97316;padding:24px;text-align:center">
            <h2 style="margin:0;color:#fff;font-size:22px">🚗 DriveEase</h2>
            <p style="margin:6px 0 0;color:#fff9;font-size:13px">Booking Confirmed</p>
          </div>
          <div style="padding:24px">
            <p>Hi <strong>${user.name}</strong>,</p>
            <p>Your booking <strong>#${booking._id.toString().slice(-6).toUpperCase()}</strong> has been confirmed.</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
              <tr><td style="padding:6px 0;color:#94a3b8">Vehicle</td><td style="text-align:right"><strong>${vehicle?.make} ${vehicle?.model}</strong></td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Duration</td><td style="text-align:right">${days} day(s)</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">Base Amount</td><td style="text-align:right">₹${booking.baseAmount?.toFixed(2)}</td></tr>
              <tr><td style="padding:6px 0;color:#94a3b8">GST (18%)</td><td style="text-align:right">₹${booking.gstAmount?.toFixed(2)}</td></tr>
              <tr style="border-top:1px solid #1e293b"><td style="padding:10px 0;font-weight:bold;color:#f97316;font-size:16px">Total Paid</td><td style="text-align:right;font-weight:bold;color:#f97316;font-size:16px">₹${booking.totalPrice?.toFixed(2)}</td></tr>
            </table>
            <p style="color:#64748b;font-size:12px">Full GST invoice attached. Drive safely! 🙏</p>
          </div>
        </div>
      `,
      attachments: [{
        filename: `DriveEase_Invoice_${booking._id}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf'
      }]
    });

    console.log("📨 GST Invoice Email Sent! Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error("❌ Failed to send invoice email:", error);
  }
};

module.exports = { sendInvoiceEmail };
