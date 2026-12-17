import express from "express";
import crypto from "crypto";
import razorpay from "../config/razorpay.js";
import { generateReceipt } from "../utils/generateReceipt.js";
import { sendEmail } from "../utils/sendEmail.js";
import { verifySMTP } from "../utils/sendEmail.js";
import { Donation, NGO, ActivityLog } from "../models/index.js";


const router = express.Router(); // ✅ THIS WAS MISSING



// CREATE ORDER
router.post("/create-order",  async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount) {
      return res.status(400).json({ message: "Amount is required" });
    }

    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay expects paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    console.log("BACKEND RAW BODY:", req.body);

    res.status(200).json(order);
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    res.status(500).json({ message: "Order creation failed" });
  }
});

/* VERIFY PAYMENT (single route) */
router.post("/verify", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      email,
      name,
      amount,
    } = req.body;

    // Debugging logs: inspect incoming payload and environment
    console.log('PAYMENT VERIFY CALLED - body:', req.body);
    console.log('RAZORPAY_KEY_SECRET set:', !!process.env.RAZORPAY_KEY_SECRET);

    const sign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (sign !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    // 4️⃣ SAVE TO DATABASE (Real-time reflection)
    // Find the first NGO for demo purposes if not specified
    const ngo = await NGO.findOne();
    const ngoId = ngo ? ngo.id : 1;

    const savedDonation = await Donation.create({
      donor_name: name || "Anonymous",
      amount: amount,
      donation_type: "Money",
      status: "Completed",
      ngo_id: ngoId,
      date: new Date()
    });

    // Log the activity
    await ActivityLog.create({
      ngo_id: ngoId,
      action_type: "Donation Received",
      entity_type: "Donation",
      entity_id: savedDonation.id,
      message: `Received ₹${amount} donation from ${name || "Anonymous donor"}`,
      severity: "Info"
    });

    // Generate receipt PDF (returns path)
    const receiptPath = await generateReceipt({
      name,
      email,
      amount,
      paymentId: razorpay_payment_id,
    });

    // Send receipt email (attach by path)
    try {
      const gst = Number((amount * 0.18).toFixed(2));
      const total = Number((Number(amount) + gst).toFixed(2));

      const emailHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f9f9f9; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 32px; font-weight: bold; }
        .header p { margin: 5px 0 0 0; font-size: 14px; opacity: 0.9; }
        .content { padding: 30px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 14px; font-weight: bold; color: #059669; text-transform: uppercase; margin-bottom: 10px; border-bottom: 2px solid #10b981; padding-bottom: 8px; }
        .info-row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px; }
        .info-label { color: #666; }
        .info-value { font-weight: 500; color: #333; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        table th { background-color: #f0fdf4; padding: 12px; text-align: left; font-weight: bold; color: #059669; border-bottom: 2px solid #10b981; font-size: 13px; }
        table td { padding: 12px; border-bottom: 1px solid #e0e0e0; font-size: 14px; }
        table tr:last-child td { border-bottom: 2px solid #10b981; }
        .total-row { background-color: #f0fdf4; font-weight: bold; color: #059669; }
        .amount-right { text-align: right; }
        .footer { background-color: #f9f9f9; padding: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #e0e0e0; }
        .cta-button { display: inline-block; background-color: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .highlight { color: #10b981; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💚 ResQ NGO</h1>
            <p>Saving Lives, One Rescue at a Time</p>
        </div>
        
        <div class="content">
            <p>Dear <strong>${name}</strong>,</p>
            
            <p>Thank you so much for your <span class="highlight">generous donation</span>! Your contribution makes a real difference in rescuing and caring for animals in need. We truly appreciate your compassion and support.</p>
            
            <div class="section">
                <div class="section-title">💳 Payment Confirmation</div>
                <div class="info-row">
                    <span class="info-label">Order ID:</span>
                    <span class="info-value">${razorpay_order_id}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Payment ID:</span>
                    <span class="info-value">${razorpay_payment_id}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Email:</span>
                    <span class="info-value">${email}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Date:</span>
                    <span class="info-value">${new Date().toLocaleDateString('en-IN')}</span>
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">📊 Donation Summary</div>
                <table>
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th class="amount-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Donation Amount</td>
                            <td class="amount-right"><strong>₹${Number(amount).toFixed(2)}</strong></td>
                        </tr>
                        <tr>
                            <td>GST (18%)</td>
                            <td class="amount-right"><strong>₹${gst.toFixed(2)}</strong></td>
                        </tr>
                        <tr class="total-row">
                            <td>Total Amount Paid</td>
                            <td class="amount-right">₹${total.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div class="section">
                <p><strong>📎 A detailed professional receipt has been attached to this email.</strong></p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <p style="font-size: 14px; color: #666;">Your contribution helps us continue our life-saving mission.</p>
                <p style="font-size: 13px; color: #999;">100% of donations go towards animal rescue, care, and rehabilitation.</p>
            </div>
            
            <p>If you have any questions about your donation, please don't hesitate to reach out to us at <strong>support@resq-ngo.com</strong>.</p>
            
            <p>With heartfelt gratitude,<br><strong>The ResQ NGO Team</strong></p>
        </div>
        
        <div class="footer">
            <p><strong>ResQ NGO</strong> • Saving Lives, One Rescue at a Time</p>
            <p>Email: support@resq-ngo.com | Web: www.resq-ngo.com</p>
            <p>This is an automated receipt. No signature required.</p>
        </div>
    </div>
</body>
</html>
      `;

      await sendEmail({
        to: email,
        subject: `🎉 Thank You! Donation Receipt - ResQ NGO (Order #${razorpay_order_id})`,
        text: `Dear ${name},\n\nThank you for your generous donation of ₹${amount}! Your contribution helps us rescue and care for animals in need.\n\nDonation Summary:\n- Donation Amount: ₹${Number(amount).toFixed(2)}\n- GST (18%): ₹${gst.toFixed(2)}\n- Total: ₹${total.toFixed(2)}\n\nPayment ID: ${razorpay_payment_id}\nOrder ID: ${razorpay_order_id}\n\nPlease find the professional receipt attached.\n\nWith gratitude,\nResQ NGO Team`,
        html: emailHTML,
        attachments: [
          {
            filename: `receipt_${razorpay_order_id}.pdf`,
            path: receiptPath,
            contentType: 'application/pdf',
          },
        ],
      });

      console.log('Receipt email successfully sent to', email);
      res.json({ success: true });
    } catch (emailErr) {
      console.error('Failed to send receipt email:', emailErr && emailErr.message ? emailErr.message : emailErr);
      // If SMTP auth error, return helpful message to caller
      if (emailErr && emailErr.code === 'EAUTH') {
        return res.status(500).json({ message: 'Email sending failed: authentication error. Check EMAIL_USER and EMAIL_APP_PASSWORD (use App Password).' });
      }
      return res.status(500).json({ message: 'Email sending failed', details: (emailErr && emailErr.message) || String(emailErr) });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Verification failed" });
  }
});

// TEST endpoint to validate SMTP credentials and send a test receipt
router.post('/test-send-email', async (req, res) => {
  const { to, name } = req.body || {};
  if (!to) return res.status(400).json({ message: 'Email "to" is required in body' });

  try {
    await verifySMTP();
  } catch (verifyErr) {
    console.error('SMTP verify failed:', verifyErr && verifyErr.message ? verifyErr.message : verifyErr);
    return res.status(500).json({ message: 'SMTP verification failed', details: verifyErr && verifyErr.message });
  }

  try {
    const receiptPath = await generateReceipt({ name: name || 'Test User', email: to, amount: '1', paymentId: `test-${Date.now()}` });
    await sendEmail({
      to,
      subject: 'Test Receipt from ResQ NGO',
      text: `This is a test receipt for ${name || 'Test User'}`,
      attachments: [{ filename: 'test.pdf', path: receiptPath }],
    });
    res.json({ success: true, message: 'Test email sent' });
  } catch (err) {
    console.error('Test email send failed:', err && err.message ? err.message : err);
    res.status(500).json({ message: 'Test email failed', details: err && err.message });
  }
});



export default router; // ✅ REQUIRED
