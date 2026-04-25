import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ChevronRight, Tag, Lock, CreditCard, ShieldCheck, Banknote } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { vehicleAPI, bookingAPI, adminAPI, paymentAPI } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const GST_RATE = 0.18;
const DRIVER_RATE = 500;
const SECURITY_DEPOSIT = 5000;

const addOnOptions = [
  { name: 'GPS', pricePerDay: 100, icon: '📍' },
  { name: 'Child Seat', pricePerDay: 150, icon: '👶' },
  { name: 'Insurance', pricePerDay: 200, icon: '🛡️' },
  { name: 'WiFi Hotspot', pricePerDay: 75, icon: '📶' },
];

const tripTypes = [
  { value: 'local', label: '🏙️ Local', desc: 'Within city limits', surcharge: 0 },
  { value: 'outstation', label: '🛣️ Outstation', desc: 'Intercity travel (+20%)', surcharge: 0.20 },
];

// ─── Stripe card element shared styles ──────────────────────────────────────
const stripeElementStyle = {
  base: {
    color: '#f1f5f9',
    fontFamily: '"Inter", sans-serif',
    fontSize: '15px',
    fontSmoothing: 'antialiased',
    '::placeholder': { color: '#64748b' },
  },
  invalid: { color: '#f87171', iconColor: '#f87171' },
};

// ─── Inner Step-3 form (needs Stripe context) ────────────────────────────────
function StripePaymentForm({
  bookingId,
  total,
  onBack,
  onSuccess,
}: {
  bookingId: string;
  total: number;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [cardholderName, setCardholderName] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const fieldStyle = (field: string) => ({
    padding: '0.875rem 1rem',
    borderRadius: 'var(--radius-lg)',
    border: `1.5px solid ${focusedField === field ? 'var(--color-orange-500)' : 'var(--color-navy-600)'}`,
    background: 'var(--color-navy-950, #0a0f1e)',
    transition: 'border-color 0.2s',
    cursor: 'text',
  });

  const handlePay = async () => {
    if (!stripe || !elements) return;

    const cardNumber = elements.getElement(CardNumberElement);
    if (!cardNumber) return;

    if (!cardholderName.trim()) {
      toast.error('Please enter the cardholder name');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Create PaymentIntent on server
      const intentRes = await paymentAPI.createPaymentIntent({ bookingId });
      const { clientSecret } = intentRes.data.data;

      // 2. Confirm card on Stripe
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardNumber,
          billing_details: { name: cardholderName },
        },
      });

      if (result.error) {
        toast.error(result.error.message || 'Payment failed');
        setSubmitting(false);
        return;
      }

      if (result.paymentIntent?.status === 'succeeded') {
        // 3. Confirm on our server
        await paymentAPI.confirmPayment({
          paymentIntentId: result.paymentIntent.id,
          paymentMethod: 'card',
        });
        toast.success('Payment successful! Invoice sent to your email 📧');
        onSuccess();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div>
      {/* ── Test-mode badge ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 0.875rem', borderRadius: 'var(--radius-lg)',
        background: 'rgba(250,204,21,0.08)', border: '1px solid rgba(250,204,21,0.25)',
        marginBottom: '1.5rem', fontSize: '0.75rem', color: '#fbbf24', fontWeight: 600,
      }}>
        <span>🔒</span> Stripe Test Mode — use card <strong>4242 4242 4242 4242</strong>, any future date &amp; CVC
      </div>

      {/* ── Card form ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', marginBottom: '1.75rem' }}>
        {/* Cardholder name */}
        <div>
          <label style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.4rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Cardholder Name
          </label>
          <input
            className="input"
            placeholder="Full name as on card"
            value={cardholderName}
            onChange={e => setCardholderName(e.target.value)}
            onFocus={() => setFocusedField('name')}
            onBlur={() => setFocusedField(null)}
            style={{
              border: `1.5px solid ${focusedField === 'name' ? 'var(--color-orange-500)' : 'var(--color-navy-600)'}`,
              background: 'var(--color-navy-950, #0a0f1e)',
              transition: 'border-color 0.2s',
            }}
          />
        </div>

        {/* Card number */}
        <div>
          <label style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.4rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Card Number
          </label>
          <div style={fieldStyle('number')}>
            <CardNumberElement
              options={{ style: stripeElementStyle, showIcon: true }}
              onFocus={() => setFocusedField('number')}
              onBlur={() => setFocusedField(null)}
            />
          </div>
        </div>

        {/* Expiry + CVC */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.4rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Expiry Date
            </label>
            <div style={fieldStyle('expiry')}>
              <CardExpiryElement
                options={{ style: stripeElementStyle }}
                onFocus={() => setFocusedField('expiry')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.775rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.4rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              CVC
            </label>
            <div style={fieldStyle('cvc')}>
              <CardCvcElement
                options={{ style: stripeElementStyle }}
                onFocus={() => setFocusedField('cvc')}
                onBlur={() => setFocusedField(null)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Trust badges ── */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
        marginBottom: '1.5rem', padding: '0.75rem',
        borderRadius: 'var(--radius-lg)', background: 'rgba(22,163,74,0.06)',
        border: '1px solid rgba(22,163,74,0.18)',
      }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Lock size={12} color="#22c55e" /> SSL Encrypted
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShieldCheck size={12} color="#22c55e" /> PCI DSS Compliant
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <CreditCard size={12} color="#22c55e" /> Powered by Stripe
        </span>
      </div>

      {/* ── Actions ── */}
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn-secondary" onClick={onBack} disabled={submitting}
          style={{ flex: 1, justifyContent: 'center' }}>
          Back
        </button>
        <button className="btn-primary" onClick={handlePay} disabled={submitting || !stripe}
          style={{ flex: 2, justifyContent: 'center', gap: '0.5rem', position: 'relative', overflow: 'hidden' }}>
          {submitting ? (
            <>
              <span style={{
                width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white', borderRadius: '50%',
                display: 'inline-block', animation: 'spin 0.7s linear infinite',
              }} />
              Processing...
            </>
          ) : (
            <>
              <Lock size={15} /> Pay ₹{total.toFixed(2)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Cash Payment Panel ───────────────────────────────────────────────────────
function CashPaymentPanel({
  bookingId,
  total,
  onBack,
  onSuccess,
}: {
  bookingId: string;
  total: number;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const handleConfirmCash = async () => {
    setSubmitting(true);
    try {
      await paymentAPI.confirmCashPayment({ bookingId });
      toast.success('Booking confirmed! Please bring cash to the branch on pickup. 💵');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not confirm booking. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div>
      {/* Info panel */}
      <div style={{
        padding: '1.25rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem',
        background: 'rgba(34,197,94,0.07)', border: '1.5px solid rgba(34,197,94,0.28)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '1.4rem' }}>💵</span>
          <span style={{ fontWeight: 700, color: '#22c55e', fontSize: '0.95rem' }}>Pay Cash at Branch</span>
        </div>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--color-gray-300)', fontSize: '0.83rem', lineHeight: 1.7 }}>
          <li>Your booking will be confirmed immediately.</li>
          <li>Please bring the full amount of <strong style={{ color: 'var(--color-orange-400)' }}>₹{total.toFixed(2)}</strong> in cash to the branch on your pickup date.</li>
          <li>The refundable security deposit (₹5,000) is included in this amount.</li>
          <li>Staff will verify your ID and collect payment at the counter.</li>
        </ul>
      </div>

      {/* Trust note */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem',
        marginBottom: '1.5rem', padding: '0.75rem',
        borderRadius: 'var(--radius-lg)', background: 'rgba(22,163,74,0.06)',
        border: '1px solid rgba(22,163,74,0.18)',
      }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShieldCheck size={12} color="#22c55e" /> Booking secured instantly
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Check size={12} color="#22c55e" /> No card required
        </span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button className="btn-secondary" onClick={onBack} disabled={submitting}
          style={{ flex: 1, justifyContent: 'center' }}>
          Back
        </button>
        <button className="btn-primary" onClick={handleConfirmCash} disabled={submitting}
          style={{ flex: 2, justifyContent: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #16a34a, #15803d)' }}>
          {submitting ? (
            <>
              <span style={{
                width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)',
                borderTopColor: 'white', borderRadius: '50%',
                display: 'inline-block', animation: 'spin 0.7s linear infinite',
              }} />
              Confirming...
            </>
          ) : (
            <>
              <Banknote size={15} /> Confirm Booking (Pay on Pickup)
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Main BookingWizard component ────────────────────────────────────────────
export default function BookingWizard() {
  const { vehicleId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [step, setStep] = useState(1);
  const [vehicle, setVehicle] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stripePromise, setStripePromise] = useState<any>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');

  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [tripType, setTripType] = useState('local');
  const [driverRequired, setDriverRequired] = useState(false);
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoValid, setPromoValid] = useState<boolean | null>(null);
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);

  useEffect(() => {
    vehicleAPI.getVehicle(vehicleId!).then(res => {
      setVehicle(res.data.data.vehicle);
      setLoading(false);
    }).catch(() => setLoading(false));

    adminAPI.getBranches().then(res => {
      setBranches(res.data.data.branches || []);
    }).catch(() => {});

    // Load Stripe publishable key from server
    paymentAPI.getStripeKey().then(res => {
      setStripePromise(loadStripe(res.data.publishableKey));
    }).catch(() => {
      // Fallback to env key if server fails
      setStripePromise(loadStripe('pk_test_51TN4DSRxzWERueEuAv2jHo5Dmb21AFB3aUS1DFrhnampfPNNDtyVLDKT26ei2x0QnvFviZMGoJTAwmocBvCaP7Tp00ILsoqq2O'));
    });
  }, [vehicleId]);

  const days = startDate && endDate ? Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const pricePerDay = vehicle?.adjustedPrice || vehicle?.pricePerDay || 0;

  const tripSurcharge = tripTypes.find(t => t.value === tripType)?.surcharge || 0;
  const baseRental = pricePerDay * days * (1 + tripSurcharge);
  const addOnTotal = selectedAddOns.reduce((sum, name) => {
    const addon = addOnOptions.find(a => a.name === name);
    return sum + (addon ? addon.pricePerDay * days : 0);
  }, 0);
  const driverCharge = driverRequired ? DRIVER_RATE * days : 0;
  const subtotalBeforeDiscount = baseRental + addOnTotal + driverCharge;
  const promoDiscountAmt = promoValid ? (subtotalBeforeDiscount * promoDiscount / 100) : 0;
  const loyaltyDiscount = useLoyaltyPoints ? Math.min(Math.floor((user?.loyaltyPoints || 0) / 100) * 500, subtotalBeforeDiscount * 0.2) : 0;
  const taxableAmount = subtotalBeforeDiscount - promoDiscountAmt - loyaltyDiscount;
  const gstAmount = taxableAmount * GST_RATE;
  const total = taxableAmount + gstAmount + SECURITY_DEPOSIT;

  const toggleAddOn = (name: string) => {
    setSelectedAddOns(prev => prev.includes(name) ? prev.filter(a => a !== name) : [...prev, name]);
  };

  const validatePromo = async () => {
    try {
      const res = await adminAPI.validatePromo(promoCode);
      setPromoDiscount(res.data.data.promo.discountPercent);
      setPromoValid(true);
      toast.success(`Promo applied! ${res.data.data.promo.discountPercent}% off`);
    } catch {
      setPromoValid(false);
      setPromoDiscount(0);
      toast.error('Invalid promo code');
    }
  };

  // Create the booking record, then proceed to payment step
  const handleProceedToPayment = async () => {
    setSubmittingBooking(true);
    try {
      const res = await bookingAPI.createBooking({
        vehicleId, startDate, endDate,
        tripType,
        driverRequired,
        addOns: selectedAddOns,
        promoCode: promoValid ? promoCode : undefined,
        useLoyaltyPoints,
        paymentMethod,
      });
      const bookingId = res.data.data.booking._id;
      setCreatedBookingId(bookingId);
      setStep(3);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create booking. Please try again.');
    }
    setSubmittingBooking(false);
  };

  if (loading) return <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-xl)' }} />;
  if (!vehicle) return <div style={{ textAlign: 'center', padding: '4rem' }}><h2>Vehicle not found</h2></div>;

  const stepLabels = ['Trip & Add-ons', 'Review', 'Payment'];
  const cardBorder = (active: boolean) => `2px solid ${active ? 'var(--color-orange-500)' : 'var(--color-navy-700)'}`;

  const surchargeNotices: any[] = [];
  if (vehicle?.isHoliday) surchargeNotices.push({ icon: '🎉', label: 'Public Holiday', pct: vehicle.holidaySurcharge, color: '#f97316' });
  if (vehicle?.isWeekend) surchargeNotices.push({ icon: '📅', label: 'Weekend', pct: vehicle.weekendSurcharge, color: '#8b5cf6' });
  if (vehicle?.isHighDemand) surchargeNotices.push({ icon: '🔥', label: 'High Demand', pct: vehicle.demandSurcharge, color: '#ef4444' });

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Book {vehicle.make} {vehicle.model}</h1>
      <p style={{ color: 'var(--color-gray-400)', marginBottom: surchargeNotices.length ? '1rem' : '2rem' }}>Complete your reservation in 3 easy steps</p>

      {/* Pricing Surcharge Banners */}
      {surchargeNotices.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {surchargeNotices.map(notice => (
            <div key={notice.label} style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.75rem 1rem', borderRadius: 'var(--radius-lg)',
              background: `${notice.color}18`, border: `1px solid ${notice.color}55`,
            }}>
              <span style={{ fontSize: '1.2rem' }}>{notice.icon}</span>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 700, color: notice.color, fontSize: '0.875rem' }}>
                  {notice.label} Surcharge — +{notice.pct}% applied to base price
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', marginTop: 2 }}>
                  Base ₹{vehicle.pricePerDay?.toLocaleString('en-IN')}/day → Adjusted ₹{vehicle.adjustedPrice?.toLocaleString('en-IN')}/day
                </div>
              </div>
              <span style={{ fontWeight: 800, color: notice.color, fontSize: '1rem' }}>+{notice.pct}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Progress Steps */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '0.5rem' }}>
        {stepLabels.map((label, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: step > i + 1 ? 'var(--color-success)' : step === i + 1 ? 'var(--color-orange-500)' : 'var(--color-navy-700)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 700, color: 'white', flexShrink: 0
            }}>{step > i + 1 ? <Check size={16} /> : i + 1}</div>
            <span style={{ fontSize: '0.8rem', fontWeight: step === i + 1 ? 600 : 400, color: step === i + 1 ? 'white' : 'var(--color-gray-500)' }}>{label}</span>
            {i < 2 && <div style={{ flex: 1, height: '2px', background: step > i + 1 ? 'var(--color-success)' : 'var(--color-navy-700)' }} />}
          </div>
        ))}
      </div>

      {/* ── STEP 1 ── */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
          <h3 style={{ marginBottom: '1rem' }}>Trip Type</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
            {tripTypes.map(tt => (
              <div key={tt.value} onClick={() => setTripType(tt.value)}
                style={{
                  padding: '1rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer', textAlign: 'center',
                  background: tripType === tt.value ? 'rgba(249,115,22,0.1)' : 'var(--color-navy-900)',
                  border: cardBorder(tripType === tt.value), transition: 'all 0.2s'
                }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{tt.label.split(' ')[0]}</div>
                <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{tt.label.split(' ').slice(1).join(' ')}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-gray-500)', marginTop: '0.25rem' }}>{tt.desc}</div>
              </div>
            ))}
          </div>


          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Pickup Date</label>
              <input type="date" className="input" value={startDate} onChange={e => setStartDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-gray-400)', display: 'block', marginBottom: '0.375rem' }}>Return Date</label>
              <input type="date" className="input" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate || new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <h4 style={{ marginBottom: '0.75rem' }}>Driver Hire</h4>
          <div onClick={() => setDriverRequired(d => !d)} style={{
            padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer', marginBottom: '2rem',
            background: driverRequired ? 'rgba(249,115,22,0.1)' : 'var(--color-navy-900)',
            border: cardBorder(driverRequired),
            display: 'flex', alignItems: 'center', gap: '1rem', transition: 'all 0.2s'
          }}>
            <span style={{ fontSize: '1.75rem' }}>🧑‍✈️</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Add a Professional Driver</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', marginTop: 2 }}>₹{DRIVER_RATE}/day · Driver assigned at pickup</div>
            </div>
            <div style={{
              width: 22, height: 22, borderRadius: 6, border: cardBorder(driverRequired),
              background: driverRequired ? 'var(--color-orange-500)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {driverRequired && <Check size={14} color="white" />}
            </div>
          </div>

          <h4 style={{ marginBottom: '1rem' }}>Optional Add-ons</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
            {addOnOptions.map(addon => (
              <div key={addon.name} onClick={() => toggleAddOn(addon.name)}
                style={{
                  padding: '1rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer',
                  background: selectedAddOns.includes(addon.name) ? 'rgba(249,115,22,0.1)' : 'var(--color-navy-900)',
                  border: `1px solid ${selectedAddOns.includes(addon.name) ? 'var(--color-orange-500)' : 'var(--color-navy-700)'}`,
                  display: 'flex', alignItems: 'center', gap: '0.75rem', transition: 'all 0.2s'
                }}>
                <span style={{ fontSize: '1.5rem' }}>{addon.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{addon.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)' }}>₹{addon.pricePerDay}/day</div>
                </div>
                <div style={{
                  width: '20px', height: '20px', borderRadius: '4px',
                  border: `2px solid ${selectedAddOns.includes(addon.name) ? 'var(--color-orange-500)' : 'var(--color-navy-600)'}`,
                  background: selectedAddOns.includes(addon.name) ? 'var(--color-orange-500)' : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {selectedAddOns.includes(addon.name) && <Check size={14} color="white" />}
                </div>
              </div>
            ))}
          </div>

          <button className="btn-primary" disabled={!startDate || !endDate || days < 1}
            onClick={() => setStep(2)} style={{ width: '100%', justifyContent: 'center', padding: '0.875rem' }}>
            Continue <ChevronRight size={18} />
          </button>
        </motion.div>
      )}

      {/* ── STEP 2 ── */}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Review Your Booking</h3>

          <div style={{ background: 'var(--color-navy-900)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem' }}>
            {surchargeNotices.length > 0 ? (
              <div style={{ marginBottom: '1rem' }}>
                {surchargeNotices.map(notice => (
                  <div key={notice.label} style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.5rem 0.75rem', borderRadius: '8px', marginBottom: '0.4rem',
                    background: `${notice.color}15`, border: `1px solid ${notice.color}40`, fontSize: '0.8rem'
                  }}>
                    <span>{notice.icon}</span>
                    <span style={{ color: notice.color, fontWeight: 600 }}>{notice.label} — +{notice.pct}% surcharge included in price</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem',
                padding: '0.5rem 0.75rem', borderRadius: '8px',
                background: '#16a34a15', border: '1px solid #16a34a40', fontSize: '0.8rem'
              }}>
                <span>✅</span>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>Standard pricing — no surcharges today</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--color-gray-500)' }}>
              <span>Base rate</span><span>₹{vehicle.pricePerDay?.toLocaleString('en-IN')}/day</span>
            </div>
            {vehicle.adjustedPrice !== vehicle.pricePerDay && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#f97316' }}>
                <span>Adjusted rate (after surcharge)</span><span>₹{vehicle.adjustedPrice?.toLocaleString('en-IN')}/day</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.75rem' }}>
              <span style={{ color: 'var(--color-gray-400)' }}>{vehicle.make} {vehicle.model} × {days} days{tripSurcharge > 0 ? ` (+${tripSurcharge * 100}% ${tripType})` : ''}</span>
              <span>₹{baseRental.toFixed(2)}</span>
            </div>
            {driverRequired && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--color-gray-400)' }}>🧑‍✈️ Driver × {days} days</span>
                <span>₹{driverCharge.toFixed(2)}</span>
              </div>
            )}
            {selectedAddOns.map(name => {
              const addon = addOnOptions.find(a => a.name === name);
              return (
                <div key={name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--color-gray-400)' }}>+ {name} × {days} days</span>
                  <span>₹{addon ? (addon.pricePerDay * days).toFixed(2) : '0.00'}</span>
                </div>
              );
            })}
            {promoValid && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--color-success)', fontSize: '0.875rem' }}>
                <span>Promo: {promoCode.toUpperCase()} (-{promoDiscount}%)</span>
                <span>-₹{promoDiscountAmt.toFixed(2)}</span>
              </div>
            )}
            {loyaltyDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--color-info)', fontSize: '0.875rem' }}>
                <span>Loyalty Points Discount</span>
                <span>-₹{loyaltyDiscount.toFixed(2)}</span>
              </div>
            )}
            <div style={{ borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--color-gray-400)' }}>
                <span>Taxable Amount</span><span>₹{taxableAmount.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>
                <span>CGST @ 9%</span><span>₹{(gstAmount / 2).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.8rem', color: 'var(--color-gray-500)' }}>
                <span>SGST @ 9%</span><span>₹{(gstAmount / 2).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--color-gray-400)' }}>
                <span>Security Deposit (Refundable)</span>
                <span>₹{SECURITY_DEPOSIT.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.15rem', borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.75rem' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--color-orange-400)' }}>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Tag size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-gray-500)' }} />
              <input className="input" placeholder="Promo code" value={promoCode}
                onChange={e => { setPromoCode(e.target.value); setPromoValid(null); }}
                style={{ paddingLeft: '2.25rem' }} />
            </div>
            <button className="btn-secondary" onClick={validatePromo} disabled={!promoCode}>Apply</button>
          </div>

          {(user?.loyaltyPoints || 0) >= 100 && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
              <input type="checkbox" checked={useLoyaltyPoints} onChange={e => setUseLoyaltyPoints(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--color-orange-500)' }} />
              Use {user?.loyaltyPoints} loyalty points (up to ₹{Math.min(Math.floor((user?.loyaltyPoints || 0) / 100) * 5, subtotalBeforeDiscount * 0.2).toFixed(2)} off)
            </label>
          )}

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn-secondary" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: 'center' }}>Back</button>
            <button className="btn-primary" onClick={handleProceedToPayment} disabled={submittingBooking}
              style={{ flex: 2, justifyContent: 'center' }}>
              {submittingBooking ? 'Preparing…' : <>Continue to Payment <ChevronRight size={18} /></>}
            </button>
          </div>
        </motion.div>
      )}

      {/* ── STEP 3 — Payment ── */}
      {step === 3 && createdBookingId && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">

          {/* ── Payment method selector ── */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Choose Payment Method</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {/* Card option */}
              <div
                onClick={() => setPaymentMethod('card')}
                style={{
                  padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer',
                  background: paymentMethod === 'card' ? 'rgba(99,91,255,0.1)' : 'var(--color-navy-900)',
                  border: `2px solid ${paymentMethod === 'card' ? '#635bff' : 'var(--color-navy-700)'}`,
                  display: 'flex', alignItems: 'center', gap: '0.75rem', transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: paymentMethod === 'card' ? 'linear-gradient(135deg, #635bff, #0a2540)' : 'var(--color-navy-700)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <CreditCard size={18} color="white" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Card / Online</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-gray-400)', marginTop: 2 }}>Secure payment via Stripe</div>
                </div>
                {paymentMethod === 'card' && (
                  <div style={{ marginLeft: 'auto', width: 20, height: 20, borderRadius: '50%', background: '#635bff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={12} color="white" />
                  </div>
                )}
              </div>

              {/* Cash option */}
              <div
                onClick={() => setPaymentMethod('cash')}
                style={{
                  padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)', cursor: 'pointer',
                  background: paymentMethod === 'cash' ? 'rgba(34,197,94,0.1)' : 'var(--color-navy-900)',
                  border: `2px solid ${paymentMethod === 'cash' ? '#22c55e' : 'var(--color-navy-700)'}`,
                  display: 'flex', alignItems: 'center', gap: '0.75rem', transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: paymentMethod === 'cash' ? 'linear-gradient(135deg, #16a34a, #052e16)' : 'var(--color-navy-700)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Banknote size={18} color="white" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Cash</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-gray-400)', marginTop: 2 }}>Pay at branch on pickup</div>
                </div>
                {paymentMethod === 'cash' && (
                  <div style={{ marginLeft: 'auto', width: 20, height: 20, borderRadius: '50%', background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={12} color="white" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Amount summary (shared for both methods) */}
          <div style={{
            background: 'var(--color-navy-900)', borderRadius: 'var(--radius-lg)',
            padding: '1rem 1.25rem', marginBottom: '1.5rem',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '0.35rem' }}>
              <span>Taxable Amount</span><span>₹{taxableAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '0.35rem' }}>
              <span>GST (CGST 9% + SGST 9%)</span><span>₹{gstAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-gray-500)', marginBottom: '0.35rem' }}>
              <span>Refundable Security Deposit</span><span>₹{SECURITY_DEPOSIT.toFixed(2)}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--color-navy-700)', paddingTop: '0.65rem', marginTop: '0.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-400)', marginBottom: '0.2rem' }}>Total Amount Due</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-orange-400)' }}>₹{total.toFixed(2)}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-success)', fontWeight: 600, marginTop: '0.4rem' }}>
                🛡️ ₹{SECURITY_DEPOSIT.toLocaleString('en-IN')} deposit is fully refundable at end of rent
              </div>
            </div>
          </div>

          {/* ── Card payment via Stripe ── */}
          {paymentMethod === 'card' && stripePromise && (
            <Elements stripe={stripePromise} options={{ locale: 'en' }}>
              <StripePaymentForm
                bookingId={createdBookingId}
                total={total}
                onBack={() => setStep(2)}
                onSuccess={() => navigate('/my-bookings')}
              />
            </Elements>
          )}

          {/* ── Cash payment ── */}
          {paymentMethod === 'cash' && (
            <CashPaymentPanel
              bookingId={createdBookingId}
              total={total}
              onBack={() => setStep(2)}
              onSuccess={() => navigate('/my-bookings')}
            />
          )}
        </motion.div>
      )}

      {/* CSS spin animation */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
