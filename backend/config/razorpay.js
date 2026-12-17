import Razorpay from "razorpay";

let razorpay = null;

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (keyId && keySecret) {
  try {
    razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  } catch (err) {
    console.warn("Razorpay initialization failed:", err.message || err);
    razorpay = null;
  }
} else {
  console.warn("Razorpay keys not set. Razorpay features will be disabled.");
}

// Export a safe wrapper so imports won't throw. If not configured,
// calls will receive a clear runtime error when attempting payment ops.
const safeRazorpay = razorpay || {
  orders: {
    create: async () => {
      throw new Error("Razorpay not configured on server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
    },
  },
};

export default safeRazorpay;
