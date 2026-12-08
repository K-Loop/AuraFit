import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiCheckCircle, FiLock } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();

  const [config, setConfig] = useState({ paymentConfigured: false, shippingConfigured: false, shippingFlatRate: 0 });
  const [customer, setCustomer] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [address, setAddress] = useState({ line1: '', line2: '', city: '', state: 'Tamil Nadu', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    api.get('/orders/config').then(setConfig).catch(() => {});
  }, []);

  const shippingCost = config.shippingConfigured
    ? config.freeShippingThreshold > 0 && subtotal >= config.freeShippingThreshold
      ? 0
      : config.shippingFlatRate
    : 0;
  const total = subtotal + shippingCost;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        customer,
        address,
        paymentMethod,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          size: i.size,
          quantity: i.quantity,
          isCustom: i.isCustom,
          customization: i.customization || null,
        })),
      });

      setConfirmedOrder(res.order);
      clearCart();
    } catch (err) {
      setError(err.message || 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="py-16 sm:py-24">
        <SEO title="Order Recorded | AURA FIT" />
        <div className="max-w-2xl mx-auto px-4 bg-[#151515] border border-[rgba(233,216,189,0.22)] p-8 sm:p-12 space-y-6">
          <div className="flex items-center gap-3 text-[#C5A16D]">
            <FiCheckCircle className="w-7 h-7" />
            <span className="text-xs uppercase tracking-[0.25em]">
              {confirmedOrder.isDevelopmentOrder ? 'DEVELOPMENT MODE ORDER RECORDED' : 'ORDER CONFIRMED'}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl uppercase text-[#E9D8BD]">
            ORDER #{confirmedOrder.orderNumber}
          </h1>

          {confirmedOrder.isDevelopmentOrder && (
            <div className="p-4 bg-[#0B0B0B] border border-[#C5A16D]/40 text-xs text-[#E9D8BD] leading-relaxed space-y-1">
              <p className="font-semibold text-[#C5A16D]">Development Mode Notice</p>
              <p className="text-[#A7A19A]">
                No live payment was processed because production payment gateway credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured.
                Your order has been saved in the database with status <strong className="text-[#F5F0E8]">{confirmedOrder.paymentStatus}</strong>.
              </p>
            </div>
          )}

          <div className="border-t border-b border-[rgba(233,216,189,0.14)] py-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#A7A19A]">Order Total</span>
              <span className="text-[#E9D8BD] font-semibold">₹{Number(confirmedOrder.total).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A7A19A]">Payment Status</span>
              <span className="text-[#F5F0E8]">{confirmedOrder.paymentStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A7A19A]">Order Status</span>
              <span className="text-[#F5F0E8]">{confirmedOrder.orderStatus}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link to="/shop" className="px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]">
              Continue Shopping
            </Link>
            <Link to="/account" className="px-7 py-3.5 border border-[rgba(233,216,189,0.3)] text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">
              Track Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <SEO title="Checkout | AURA FIT" />
        <h1 className="font-display text-4xl uppercase text-[#E9D8BD]">Your Bag Is Empty</h1>
        <Link to="/shop" className="inline-block px-7 py-3.5 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em]">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16">
      <SEO title="Checkout | AURA FIT" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-6 mb-10">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">SECURE CHECKOUT</span>
          <h1 className="font-display text-5xl uppercase tracking-wide text-[#E9D8BD] mt-1">
            COMPLETE YOUR ORDER
          </h1>
        </div>

        {!config.paymentConfigured && (
          <div className="mb-8 p-4 bg-[#151515] border border-[#C5A16D]/40 flex items-start gap-3 text-xs text-[#A7A19A]">
            <FiAlertTriangle className="w-4 h-4 text-[#C5A16D] shrink-0 mt-0.5" />
            <div>
              <span className="text-[#E9D8BD] font-semibold">Development Mode Active:</span>{' '}
              Online payment gateway credentials are not configured in <code className="text-[#C5A16D]">.env</code>. Orders submitted here are persisted as development orders without simulating a real payment charge.
            </div>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Customer & Address */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                1. Customer Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  className="sm:col-span-2 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number *"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
              </div>
            </div>

            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                2. Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Address Line 1 *"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="sm:col-span-2 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="text"
                  placeholder="Address Line 2 / Landmark"
                  value={address.line2}
                  onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                  className="sm:col-span-2 bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="text"
                  required
                  placeholder="City *"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="text"
                  required
                  placeholder="State *"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  title="Enter a valid 6-digit Indian PIN code"
                  placeholder="PIN Code (6 digits) *"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="bg-[#0B0B0B] border border-[rgba(233,216,189,0.2)] px-4 py-3 text-sm text-[#F5F0E8]"
                />
              </div>
            </div>

            <div className="bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                3. Payment Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'ONLINE', label: config.paymentConfigured ? 'Razorpay (UPI / Card / Netbanking)' : 'Online Gateway (Dev Mode)' },
                  { id: 'COD', label: 'Cash / Pay on Delivery (Request)' },
                ].map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-4 text-left text-xs uppercase tracking-wider border transition-colors ${
                      paymentMethod === pm.id
                        ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                        : 'bg-[#0B0B0B] border-[rgba(233,216,189,0.2)] text-[#F5F0E8]'
                    }`}
                  >
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5">
            <div className="bg-[#151515] border border-[rgba(233,216,189,0.18)] p-6 sm:p-8 space-y-5 sticky top-28">
              <h2 className="font-display text-2xl uppercase tracking-wide text-[#E9D8BD]">
                Order Summary
              </h2>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.key} className="flex justify-between gap-3 text-xs border-b border-[rgba(233,216,189,0.08)] pb-2.5">
                    <div>
                      <p className="text-[#F5F0E8] font-medium">{item.name}</p>
                      <p className="text-[#A7A19A]">Size: {item.size} × {item.quantity}</p>
                    </div>
                    <span className="text-[#E9D8BD]">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm pt-2">
                <div className="flex justify-between text-[#A7A19A]">
                  <span>Subtotal</span>
                  <span className="text-[#F5F0E8]">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#A7A19A]">
                  <span>Shipping</span>
                  <span className="text-[#F5F0E8]">
                    {config.shippingConfigured ? `₹${shippingCost}` : 'Confirmed by studio'}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-[#E9D8BD] pt-3 border-t border-[rgba(233,216,189,0.14)]">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiLock className="w-4 h-4" />
                {submitting ? 'Submitting Order...' : config.paymentConfigured ? 'Pay & Place Order' : 'Place Order (Dev Mode)'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
