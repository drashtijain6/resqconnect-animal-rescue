import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

export const generateReceipt = ({ name, email, amount, paymentId }) => {
  return new Promise((resolve, reject) => {
    const receiptsDir = path.join(process.cwd(), 'receipts');
    try {
      fs.mkdirSync(receiptsDir, { recursive: true });
    } catch (err) {
      // mkdir failure should not block generation, but we'll still fail
      return reject(err);
    }

    const receiptPath = path.join(
      receiptsDir,
      `receipt-${paymentId}.pdf`
    );

    const doc = new PDFDocument();
    const stream = fs.createWriteStream(receiptPath);

    doc.pipe(stream);

    // Header with spacing
    doc.fontSize(16).font("Helvetica-Bold").text("ResQ Connect", { align: "center" });
    doc.fontSize(10).font("Helvetica").text("Making a Difference, One Rescue at a Time", { align: "center" });
    doc.text("Donation Receipt", { align: "center" });
    doc.moveDown(0.5);

    // Horizontal line
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    // Receipt Header Info
    doc.fontSize(9).font("Helvetica");
    doc.text(`Receipt #: ${paymentId}`, 50);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')} at ${new Date().toLocaleTimeString('en-IN')}`, 50);
    doc.moveDown(0.3);

    // Donor Details Section
    doc.fontSize(10).font("Helvetica-Bold").text("DONOR DETAILS", 50);
    doc.fontSize(9).font("Helvetica");
    doc.text(`Name: ${name}`, 50);
    doc.text(`Email: ${email}`, 50);
    doc.moveDown(0.5);

    // Donation Details Section
    doc.fontSize(10).font("Helvetica-Bold").text("DONATION SUMMARY", 50);
    doc.moveDown(0.2);

    // Horizontal line
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.3);

    // Amount breakdown table
    const subtotal = Number(amount);
    const gst = Number((subtotal * 0.18).toFixed(2));
    const total = Number((subtotal + gst).toFixed(2));

    doc.fontSize(9);
    // Column headers
    doc.text("Description", 50, doc.y, { width: 300 });
    doc.text("Amount", 380, doc.y - doc.heightOfString("Description"), { width: 150, align: "right" });
    doc.moveDown(0.4);

    // Subtotal
    doc.text("Donation Amount", 50);
    doc.text(`₹${subtotal.toFixed(2)}`, 380, doc.y - doc.heightOfString("₹" + subtotal.toFixed(2)), { align: "right" });
    doc.moveDown(0.4);

    // GST
    doc.text("GST (18%)", 50);
    doc.text(`₹${gst.toFixed(2)}`, 380, doc.y - doc.heightOfString("₹" + gst.toFixed(2)), { align: "right" });
    doc.moveDown(0.4);

    // Horizontal line
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.3);

    // Total
    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("TOTAL AMOUNT PAID", 50);
    doc.text(`₹${total.toFixed(2)}`, 380, doc.y - doc.heightOfString("₹" + total.toFixed(2)), { width: 150, align: "right" });
    doc.moveDown(0.5);

    // Payment Details Section
    doc.fontSize(10).font("Helvetica-Bold").text("PAYMENT DETAILS", 50);
    doc.fontSize(9).font("Helvetica");
    doc.text(`Payment ID: ${paymentId}`, 50);
    doc.text(`Payment Method: Online (Razorpay)`, 50);
    doc.moveDown(0.5);

    // Footer
    doc.fontSize(8).font("Helvetica");
    doc.text("Thank you for your generous donation! Your contribution will help us rescue and care for animals in need.", 50, doc.y, { align: "center", width: 500 });
    doc.moveDown(0.3);
    doc.text("ResQ Connect • Saving Lives, One Rescue at a Time", 50, doc.y, { align: "center", width: 500 });
    doc.text("This receipt has been auto-generated and is valid without a signature.", 50, doc.y, { align: "center", width: 500 });
    doc.text("For queries, contact: support@resq-ngo.com | GST ID: XXXX", 50, doc.y, { align: "center", width: 500 });

    doc.end();

    stream.on("finish", () => resolve(receiptPath));
    stream.on("error", (err) => reject(err));
  });
};
