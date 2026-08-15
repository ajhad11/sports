import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { authApi, orderApi } from '../../services/api';
import { clearCartLocal } from '../../redux/slices/cartSlice';
import { addToast } from '../../redux/slices/uiSlice';
import confetti from 'canvas-confetti';
import {
  MapPin, ShoppingBag, CreditCard, CheckCircle2,
  ArrowRight, ArrowLeft, ShieldCheck, Truck, Package, Lock, DollarSign
} from 'lucide-react';
import { FaCcVisa, FaCcMastercard, FaCcStripe } from 'react-icons/fa';
import { SiRazorpay } from 'react-icons/si';

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { items: cartItems, subtotal: cartSubtotal, appliedCoupon } = useSelector((state) => state.cart);

  // Check if this is a direct buy
  const directItem = location.state?.directItem;

  // Active step: 1: Address, 2: Review, 3: Payment, 4: Confirmation
  const [currentStep, setCurrentStep] = useState(1);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  // Custom address form state
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'United States',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'Razorpay' | 'Stripe'
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Load saved addresses if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      authApi.getAddresses().then((res) => {
        const addrs = res.data || [];
        setSavedAddresses(addrs);
        const defaultAddr = addrs.find((a) => a.is_default) || addrs[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          setFormData({
            full_name: defaultAddr.full_name,
            email: user?.email || '',
            phone: defaultAddr.phone,
            address_line1: defaultAddr.address_line1,
            address_line2: defaultAddr.address_line2 || '',
            city: defaultAddr.city,
            state: defaultAddr.state,
            pincode: defaultAddr.pincode,
            country: defaultAddr.country,
            notes: '',
          });
        }
      }).catch(() => {});
    }
  }, [isAuthenticated, user]);

  // Determine items to checkout
  const checkoutItems = directItem
    ? [{
        id: directItem.product_id,
        product_name: directItem.name,
        product_image: directItem.image,
        unit_price: directItem.price,
        size: directItem.size,
        color: directItem.color,
        quantity: directItem.quantity,
      }]
    : cartItems;

  const numericSubtotal = directItem
    ? parseFloat(directItem.price) * directItem.quantity
    : parseFloat(cartSubtotal) || 0;

  const discountAmount = appliedCoupon ? parseFloat(appliedCoupon.discount_amount) : 0;
  const shippingFee = numericSubtotal >= 50 ? 0.00 : 5.99;
  const taxAmount = numericSubtotal * 0.05;
  const totalAmount = Math.max(0, numericSubtotal - discountAmount + shippingFee + taxAmount);

  // Handle saved address selection
  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    setFormData((prev) => ({
      ...prev,
      full_name: addr.full_name,
      phone: addr.phone,
      address_line1: addr.address_line1,
      address_line2: addr.address_line2 || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country,
    }));
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email || !formData.phone || !formData.address_line1 || !formData.city || !formData.state || !formData.pincode) {
      dispatch(addToast({ type: 'warning', message: 'Please fill in all required shipping fields.' }));
      return;
    }
    setCurrentStep(2);
  };

  const handlePlaceOrder = async () => {
    try {
      setPlacingOrder(true);
      const payload = {
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        address_line1: formData.address_line1,
        address_line2: formData.address_line2,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        country: formData.country,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon?.code || '',
        notes: formData.notes,
      };

      if (directItem) {
        payload.direct_product_id = directItem.product_id;
        payload.direct_size = directItem.size;
        payload.direct_color = directItem.color;
        payload.direct_quantity = directItem.quantity;
      }

      const res = await orderApi.createOrder(payload);
      setConfirmedOrder(res.data);
      setCurrentStep(4);

      // Trigger Confetti
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      // Clear local cart if placed from cart
      if (!directItem) {
        dispatch(clearCartLocal());
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.detail || 'Failed to place order. Please try again.';
      dispatch(addToast({ type: 'error', message: msg }));
    } finally {
      setPlacingOrder(false);
    }
  };

  if (checkoutItems.length === 0 && currentStep !== 4) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center', minHeight: '60vh' }}>
        <h2>No Items to Checkout</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Your shopping cart is empty.</p>
        <Link to="/products" className="btn btn-primary">Browse Sports Gear</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh', maxWidth: '1080px' }}>
      {/* Stepper Header */}
      {currentStep !== 4 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '100%', maxWidth: '600px' }}>
            {/* Step 1 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: currentStep >= 1 ? 'var(--primary)' : 'var(--bg-surface)',
                color: currentStep >= 1 ? 'var(--text-inverse)' : 'var(--text-muted)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '6px'
              }}>
                1
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: currentStep >= 1 ? '#fff' : 'var(--text-subtle)' }}>
                Shipping
              </span>
            </div>

            <div style={{ height: '2px', flex: 1, background: currentStep >= 2 ? 'var(--primary)' : 'var(--border-color)' }} />

            {/* Step 2 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: currentStep >= 2 ? 'var(--primary)' : 'var(--bg-surface)',
                color: currentStep >= 2 ? 'var(--text-inverse)' : 'var(--text-muted)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '6px'
              }}>
                2
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: currentStep >= 2 ? '#fff' : 'var(--text-subtle)' }}>
                Review
              </span>
            </div>

            <div style={{ height: '2px', flex: 1, background: currentStep >= 3 ? 'var(--primary)' : 'var(--border-color)' }} />

            {/* Step 3 */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: currentStep >= 3 ? 'var(--primary)' : 'var(--bg-surface)',
                color: currentStep >= 3 ? 'var(--text-inverse)' : 'var(--text-muted)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '6px'
              }}>
                3
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: currentStep >= 3 ? '#fff' : 'var(--text-subtle)' }}>
                Payment
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STEP 1: SHIPPING ADDRESS */}
      {currentStep === 1 && (
        <div className="card" style={{ padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={22} color="var(--primary)" />
            <span>Step 1 — Delivery Address</span>
          </h2>

          {/* Saved Addresses Selector */}
          {savedAddresses.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <label className="form-label" style={{ marginBottom: '0.75rem' }}>Choose from Saved Addresses</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    onClick={() => handleSelectSavedAddress(addr)}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      background: selectedAddressId === addr.id ? 'rgba(0,240,255,0.1)' : 'var(--bg-surface)',
                      border: `1px solid ${selectedAddressId === addr.id ? 'var(--primary)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{addr.full_name}</span>
                      <span className="badge badge-new" style={{ fontSize: '0.65rem' }}>{addr.address_type}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {addr.address_line1}, {addr.city}, {addr.state} {addr.pincode}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
                      Phone: {addr.phone}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Address Form */}
          <form onSubmit={handleAddressSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="Apartment, suite, unit, building, floor"
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">City *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">State / Province *</label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Postal / Zip Code *</label>
                <input
                  type="text"
                  required
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Country *</label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label">Delivery Instructions (Optional)</label>
              <textarea
                rows="2"
                placeholder="Gate code, porch dropoff instructions..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="form-textarea"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary btn-lg">
                <span>Continue to Order Review</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 2: ORDER REVIEW */}
      {currentStep === 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          {/* Order Items Review */}
          <div className="card" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingBag size={20} color="var(--primary)" />
              <span>Step 2 — Review Items ({checkoutItems.length})</span>
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
              {checkoutItems.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                  <img
                    src={item.product_image || 'https://via.placeholder.com/60'}
                    alt={item.product_name}
                    style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}>{item.product_name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                      Size: {item.size || 'Standard'} | Color: {item.color || 'Default'} | Qty: {item.quantity}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)', fontSize: '1.1rem' }}>
                    ${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping Summary */}
            <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '4px' }}>
                Delivering To:
              </div>
              <div style={{ fontWeight: 700, color: '#fff' }}>{formData.full_name} ({formData.phone})</div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                {formData.address_line1}, {formData.city}, {formData.state} {formData.pincode}, {formData.country}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto' }}>
              <button onClick={() => setCurrentStep(1)} className="btn btn-secondary">
                <ArrowLeft size={16} />
                <span>Back to Address</span>
              </button>
              <button onClick={() => setCurrentStep(3)} className="btn btn-primary">
                <span>Continue to Payment</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Pricing Totals Card */}
          <div className="card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Cost Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>${numericSubtotal.toFixed(2)}</span>
              </div>
              {appliedCoupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-green)', fontWeight: 600 }}>
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Shipping</span>
                <span style={{ color: shippingFee === 0 ? 'var(--accent-green)' : '#fff', fontWeight: 600 }}>
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Estimated Tax</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>${taxAmount.toFixed(2)}</span>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>Total Amount</span>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: PAYMENT METHOD */}
      {currentStep === 3 && (
        <div className="card" style={{ padding: '2.5rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={22} color="var(--primary)" />
            <span>Step 3 — Select Payment Method</span>
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            {/* Option 1: Cash on Delivery */}
            <div
              onClick={() => setPaymentMethod('COD')}
              style={{
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                background: paymentMethod === 'COD' ? 'rgba(0,240,255,0.1)' : 'var(--bg-surface)',
                border: `2px solid ${paymentMethod === 'COD' ? 'var(--primary)' : 'var(--border-color)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                <DollarSign size={24} color="var(--accent-green)" />
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>Cash on Delivery</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Pay with cash or card upon delivery to your doorstep.
              </p>
            </div>

            {/* Option 2: Razorpay */}
            <div
              onClick={() => setPaymentMethod('Razorpay')}
              style={{
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                background: paymentMethod === 'Razorpay' ? 'rgba(0,240,255,0.1)' : 'var(--bg-surface)',
                border: `2px solid ${paymentMethod === 'Razorpay' ? 'var(--primary)' : 'var(--border-color)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                <SiRazorpay size={24} color="#00C48C" />
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>Razorpay Express</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Instant UPI, NetBanking, and credit/debit card checkout.
              </p>
            </div>

            {/* Option 3: Stripe */}
            <div
              onClick={() => setPaymentMethod('Stripe')}
              style={{
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                background: paymentMethod === 'Stripe' ? 'rgba(0,240,255,0.1)' : 'var(--bg-surface)',
                border: `2px solid ${paymentMethod === 'Stripe' ? 'var(--primary)' : 'var(--border-color)'}`,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                <FaCcStripe size={28} color="#635BFF" />
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>Credit Card / Stripe</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Visa, Mastercard, Amex secured by 256-bit encryption.
              </p>
            </div>
          </div>

          {/* Payment Details Simulated Form */}
          {(paymentMethod === 'Stripe' || paymentMethod === 'Razorpay') && (
            <div style={{ padding: '1.5rem', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', color: 'var(--accent-green)', fontWeight: 700, fontSize: '0.9rem' }}>
                <Lock size={16} />
                <span>Simulated Secure {paymentMethod} Gateway Active</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Card Number</label>
                  <input type="text" readOnly value="4242 •••• •••• 4242" className="form-input" />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Expiry / CVC</label>
                  <input type="text" readOnly value="12/28 •••" className="form-input" />
                </div>
              </div>
            </div>
          )}

          {/* Final Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button onClick={() => setCurrentStep(2)} className="btn btn-secondary">
              <ArrowLeft size={16} />
              <span>Back to Review</span>
            </button>

            <button
              onClick={handlePlaceOrder}
              disabled={placingOrder}
              className="btn btn-primary btn-lg"
              style={{ minWidth: '220px' }}
            >
              {placingOrder ? 'Processing Order...' : `Place Order ($${totalAmount.toFixed(2)})`}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: ORDER CONFIRMATION & CELEBRATION */}
      {currentStep === 4 && confirmedOrder && (
        <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
            <CheckCircle2 size={46} />
          </div>

          <span className="badge badge-success" style={{ marginBottom: '1rem' }}>
            ORDER CONFIRMED
          </span>

          <h1 style={{ fontSize: '2.4rem', fontWeight: 900, marginBottom: '0.75rem' }}>
            Gear Up! Your Order is Placed.
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '540px', margin: '0 auto 2rem' }}>
            We have received your order <strong>#{confirmedOrder.order_number}</strong>. A confirmation email has been sent to <strong>{confirmedOrder.email}</strong>.
          </p>

          <div style={{ maxWidth: '600px', margin: '0 auto 2.5rem', background: 'var(--bg-surface)', padding: '1.5rem', borderRadius: 'var(--radius-md)', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-subtle)' }}>Order Number:</span>
              <strong style={{ color: 'var(--primary)' }}>{confirmedOrder.order_number}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-subtle)' }}>Payment Method:</span>
              <strong>{confirmedOrder.payment_method} ({confirmedOrder.payment_status})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-subtle)' }}>Total Amount Paid:</span>
              <strong style={{ color: '#fff', fontSize: '1.1rem' }}>${parseFloat(confirmedOrder.total_amount).toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
              <span style={{ color: 'var(--text-subtle)' }}>Delivery To:</span>
              <span>{confirmedOrder.shipping_address_data?.address_line1}, {confirmedOrder.shipping_address_data?.city}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary btn-lg">
              <Package size={18} />
              <span>Track in Order History</span>
            </Link>
            <Link to="/products" className="btn btn-secondary btn-lg">
              <span>Continue Shopping</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
