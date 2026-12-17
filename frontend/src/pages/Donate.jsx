import { motion } from 'framer-motion';
import { useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { Heart, Shield, BadgeCheck, HandCoins, Calendar, Check, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { cn } from '@/lib/utils';
import { API_BASE_URL } from '@/lib/api';
import { toast } from 'sonner';
import React from 'react';

// ─── Zod Schema (terms included so errors.terms works correctly) ───────────────
const formSchema = z.object({
  amount: z.string().min(1, 'Please select or enter an amount'),
  donationType: z.enum(['one-time', 'monthly']),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  terms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms and Conditions to proceed' }),
  }),
});

const presetAmounts = [500, 1000, 2000, 5000];

// ─── Load Razorpay script only once ───────────────────────────────────────────
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true); // already loaded
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// ─── Animation variants ────────────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// ─── Component ─────────────────────────────────────────────────────────────────
const Donate = () => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [isCustomAmount, setIsCustomAmount] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [donatedAmount, setDonatedAmount] = useState(null);

  const { ref: heroRef, inView: heroInView } = useInView({ triggerOnce: true, threshold: 0.1 });

  const { register, handleSubmit, formState: { errors }, watch, setValue, reset } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { donationType: 'one-time', terms: false },
  });

  const donationType = watch('donationType');

  // ── Reset everything for a fresh donation ──
  const handleMakeAnother = () => {
    setIsSuccess(false);
    setSelectedAmount(null);
    setIsCustomAmount(false);
    setDonatedAmount(null);
    reset({ donationType: 'one-time', terms: false, name: '', email: '', amount: '' });
  };

  // ── Payment flow ──
  const onSubmit = async (formData) => {
    try {
      setIsSubmitting(true);

      const baseUrl = API_BASE_URL.replace('/api/v1', '');

      // 1️⃣ Create Razorpay order on backend
      const orderRes = await fetch(`${baseUrl}/api/payment/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(formData.amount) }),
      });

      if (!orderRes.ok) {
        const err = await orderRes.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to create payment order');
      }

      const orderData = await orderRes.json();

      // 2️⃣ Load Razorpay checkout script (idempotent)
      const scriptLoaded = await loadRazorpay();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Payment gateway could not be loaded. Please check your connection.');
      }

      // 3️⃣ Open Razorpay checkout modal
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.id,
        name: 'ResQ NGO',
        description: 'Animal Rescue Donation',
        image: '/logo192.png',
        handler: async (response) => {
          // 4️⃣ Verify on backend
          try {
            const verifyRes = await fetch(`${baseUrl}/api/payment/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                email: formData.email,
                name: formData.name,
                amount: formData.amount,
              }),
            });

            if (!verifyRes.ok) {
              const err = await verifyRes.json().catch(() => ({}));
              toast.error('Payment verification failed', {
                description: err.message || 'Please contact support with your payment ID.',
              });
              return;
            }

            // 5️⃣ Show success
            setDonatedAmount(Number(formData.amount));
            setIsSuccess(true);
          } catch {
            toast.error('Verification error', {
              description: 'Your payment may have gone through. Please contact support.',
            });
          }
        },
        prefill: { name: formData.name, email: formData.email },
        theme: { color: '#16a34a' },
        modal: {
          ondismiss: () => {
            toast.info('Payment cancelled', { description: 'Your payment was not completed.' });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error('Payment failed', { description: err.message || 'Something went wrong. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Success Screen ──
  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full p-8 bg-background rounded-2xl shadow-xl border border-emerald-100"
        >
          <div className="flex justify-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.8 }}
              className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center"
            >
              <Check className="w-12 h-12 text-emerald-600" />
            </motion.div>
          </div>

          <motion.h2
            className="text-2xl font-bold mb-2 text-emerald-900"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Donation Successful! 🎉
          </motion.h2>

          {donatedAmount && (
            <motion.div
              className="text-3xl font-bold text-emerald-600 my-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              ₹{donatedAmount.toLocaleString('en-IN')}
            </motion.div>
          )}

          <motion.p
            className="text-muted-foreground mb-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Thank you for your compassion! Your donation will directly fund animal rescues, medical care, and rehabilitation.
          </motion.p>

          <motion.p
            className="text-sm text-muted-foreground mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            📧 A receipt has been sent to your email address.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              onClick={handleMakeAnother}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Make Another Donation
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* ── Hero ── */}
      <section ref={heroRef} className="py-16 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <motion.div
            initial="hidden"
            animate={heroInView ? 'visible' : 'hidden'}
            variants={containerVariants}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div variants={itemVariants} className="mb-6">
              <span className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-full bg-emerald-100 text-emerald-700">
                <Heart className="w-4 h-4 mr-2" />
                Save a Life Today
              </span>
            </motion.div>
            <motion.h1
              variants={itemVariants}
              className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-6"
            >
              Support Animal Rescue
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8"
            >
              Every rupee you donate goes directly towards rescuing injured street animals, funding emergency surgeries, and providing shelter and rehabilitation. Together, we can give them a second chance at life.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* ── Donation Form ── */}
      <section className="py-12 md:py-16 bg-background">
        <div className="container px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Card className="overflow-hidden border-0 shadow-xl">
                <div className="grid md:grid-cols-2">
                  {/* Left — Form */}
                  <div className="p-6 md:p-8">
                    <CardHeader className="px-0 pt-0 pb-6">
                      <CardTitle className="text-2xl">Make a Donation</CardTitle>
                      <CardDescription>
                        Fill in the details below to make a secure donation.
                      </CardDescription>
                    </CardHeader>

                    <form onSubmit={handleSubmit(onSubmit)}>
                      <CardContent className="px-0 space-y-6">
                        {/* Donation Type */}
                        <div>
                          <Label className="mb-3 block">I want to give:</Label>
                          <RadioGroup
                            defaultValue="one-time"
                            className="grid grid-cols-2 gap-2"
                            onValueChange={(value) => setValue('donationType', value)}
                          >
                            <div>
                              <RadioGroupItem value="one-time" id="one-time" className="peer sr-only" />
                              <Label
                                htmlFor="one-time"
                                className={cn(
                                  'flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer',
                                  donationType === 'one-time' && 'border-primary'
                                )}
                              >
                                <HandCoins className="mb-2 h-6 w-6" />
                                One-time
                              </Label>
                            </div>
                            <div>
                              <RadioGroupItem value="monthly" id="monthly" className="peer sr-only" />
                              <Label
                                htmlFor="monthly"
                                className={cn(
                                  'flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer',
                                  donationType === 'monthly' && 'border-primary'
                                )}
                              >
                                <Calendar className="mb-2 h-6 w-6" />
                                Monthly
                              </Label>
                            </div>
                          </RadioGroup>
                        </div>

                        {/* Amount Selection */}
                        <div>
                          <Label className="mb-3 block">Select Amount (₹)</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                            {presetAmounts.map((amount) => (
                              <motion.div key={amount} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedAmount(amount);
                                    setIsCustomAmount(false);
                                    setValue('amount', amount.toString(), { shouldValidate: true });
                                  }}
                                  className={cn(
                                    'w-full py-3 px-4 rounded-lg border-2 font-medium transition-colors',
                                    selectedAmount === amount && !isCustomAmount
                                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                      : 'border-muted-foreground/20 hover:border-muted-foreground/40'
                                  )}
                                >
                                  ₹{amount.toLocaleString('en-IN')}
                                </button>
                              </motion.div>
                            ))}
                          </div>

                          <div className="flex items-center space-x-2">
                            <div className="flex-1">
                              <Input
                                type="number"
                                placeholder="Enter custom amount"
                                min="1"
                                className={cn('w-full', isCustomAmount ? 'border-emerald-500' : '')}
                                value={isCustomAmount ? watch('amount') : ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (value && Number(value) > 0) {
                                    setSelectedAmount(parseInt(value));
                                    setIsCustomAmount(true);
                                    setValue('amount', value, { shouldValidate: true });
                                  } else {
                                    setSelectedAmount(null);
                                    setIsCustomAmount(false);
                                    setValue('amount', '', { shouldValidate: true });
                                  }
                                }}
                              />
                            </div>
                            <span className="text-muted-foreground text-sm font-medium">INR</span>
                          </div>

                          {errors.amount && (
                            <p className="mt-1 text-sm text-destructive">{errors.amount.message}</p>
                          )}
                        </div>

                        {/* Donor Information */}
                        <div className="space-y-4">
                          <h3 className="font-semibold text-gray-800">Your Information</h3>
                          <div>
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                              id="name"
                              placeholder="John Doe"
                              className="mt-1"
                              {...register('name')}
                            />
                            {errors.name && (
                              <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="you@example.com"
                              className="mt-1"
                              {...register('email')}
                            />
                            {errors.email && (
                              <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>
                            )}
                          </div>
                        </div>

                        {/* Terms & Conditions */}
                        <div className="flex items-start space-x-2">
                          <div className="flex items-center h-5 mt-0.5">
                            <input
                              id="terms"
                              type="checkbox"
                              className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                              {...register('terms')}
                            />
                          </div>
                          <div className="text-sm">
                            <label htmlFor="terms" className="font-medium text-gray-700 cursor-pointer">
                              I agree to the{' '}
                              <a href="#" className="text-emerald-600 hover:underline font-semibold">
                                Terms and Conditions
                              </a>{' '}
                              and{' '}
                              <a href="#" className="text-emerald-600 hover:underline font-semibold">
                                Privacy Policy
                              </a>
                            </label>
                            {errors.terms && (
                              <p className="mt-1 text-destructive">{errors.terms.message}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>

                      <CardFooter className="px-0 pb-0 pt-6">
                        <Button
                          type="submit"
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 text-md shadow-md flex items-center justify-center gap-2"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                              Connecting to Secure Gateway...
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4 text-emerald-200" />
                              <span>
                                {`Proceed to Pay${selectedAmount ? ` ₹${selectedAmount.toLocaleString('en-IN')}` : ''}${donationType === 'monthly' ? ' /month' : ''}`}
                              </span>
                            </>
                          )}
                        </Button>
                      </CardFooter>
                    </form>
                  </div>

                  {/* Right — Summary */}
                  <div className="bg-muted/50 p-6 md:p-8 border-t md:border-t-0 md:border-l">
                    <h3 className="text-lg font-semibold mb-6">Donation Summary</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount</span>
                        <span className="font-medium">
                          {selectedAmount ? `₹${selectedAmount.toLocaleString('en-IN')}` : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Frequency</span>
                        <span className="font-medium capitalize">{donationType || '—'}</span>
                      </div>
                      <div className="border-t pt-4 mt-4">
                        <div className="flex justify-between font-semibold">
                          <span>Total</span>
                          <span>
                            {selectedAmount ? `₹${selectedAmount.toLocaleString('en-IN')}` : '—'}
                            {donationType === 'monthly' ? ' /month' : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Secure Donation */}
                    <div className="mt-8 p-4 bg-emerald-50/50 border border-emerald-100 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <Shield className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <h4 className="font-medium mb-1 text-emerald-950">Secure Donation</h4>
                          <p className="text-sm text-muted-foreground">
                            Your donation is securely processed and encrypted via Razorpay. We never store your card or bank credentials.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* How it helps */}
                    <div className="mt-8">
                      <h4 className="font-semibold mb-3 text-emerald-950">How your donation helps</h4>
                      <div className="space-y-4">
                        {[
                          {
                            icon: <Heart className="h-4 w-4" />,
                            title: 'Emergency Medical Care',
                            desc: 'Funds life-saving surgeries, diagnostics, and treatments for injured street animals.',
                          },
                          {
                            icon: <BadgeCheck className="h-4 w-4" />,
                            title: 'Shelter & Rehabilitation',
                            desc: 'Supports foster homes, daily nutrition, and recovery spaces for disabled animals.',
                          },
                          {
                            icon: <Shield className="h-4 w-4" />,
                            title: 'Rescue Dispatches',
                            desc: 'Sponsors ambulance dispatches, medical kits, and volunteer coordination for critical rescues.',
                          },
                        ].map(({ icon, title, desc }) => (
                          <div key={title} className="flex items-start space-x-3">
                            <div className="bg-emerald-100 p-1.5 rounded-full text-emerald-600 flex-shrink-0">
                              {icon}
                            </div>
                            <div className="text-sm">
                              <span className="font-bold text-gray-800">{title}:</span>
                              <p className="text-muted-foreground text-xs mt-0.5">{desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 text-center text-sm text-muted-foreground">
                      <p>All donations are tax exempted under <strong>Section 80G</strong> of the Income Tax Act.</p>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Impact Stats ── */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="max-w-4xl mx-auto text-center mb-12"
          >
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4 text-emerald-950">Your Impact</h2>
            <p className="text-xl text-muted-foreground">
              Together, we are creating a safer, kinder world for street animals — one life-saving rescue at a time.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { value: '12,000+', label: 'Animals Rescued' },
              { value: '1,500+', label: 'Successful Surgeries' },
              { value: '24/7',   label: 'Emergency Coverage' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                className="bg-background p-6 rounded-xl shadow-sm text-center border border-emerald-100"
              >
                <div className="text-4xl font-bold text-emerald-600 mb-2">{stat.value}</div>
                <div className="text-muted-foreground font-semibold text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Donate;