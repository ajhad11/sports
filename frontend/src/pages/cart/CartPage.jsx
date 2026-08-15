import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  updateCartQuantity,
  removeCartItem,
  clearCartLocal,
  applyCouponThunk,
  removeCoupon,
} from '../../redux/slices/cartSlice';
import { addToast } from '../../redux/slices/uiSlice';
import {
  ShoppingBag, Trash2, ArrowRight, ShieldCheck, Tag,
  Truck, ArrowLeft, CheckCircle2, AlertCircle
} from 'lucide-react';

export default function CartPage() {
  const { items, subtotal, totalItems, appliedCoupon, couponError, loading } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  // Calculations
  const numericSubtotal = parseFloat(subtotal) || 0;
  const freeShippingThreshold = 50;
  const isFreeShipping = numericSubtotal >= freeShippingThreshold;
  const progressToFreeShipping = Math.min(100, (numericSubtotal / freeShippingThreshold) * 100);
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - numericSubtotal).toFixed(2);

  const discountAmount = appliedCoupon ? parseFloat(appliedCoupon.discount_amount) : 0;
  const shippingFee = isFreeShipping || numericSubtotal === 0 ? 0.00 : 5.99;
  const taxAmount = (numericSubtotal * 0.05); // 5% tax
  const grandTotal = Math.max(0, numericSubtotal - discountAmount + shippingFee + taxAmount);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    dispatch(applyCouponThunk({ code: couponInput.trim(), amount: numericSubtotal }))
      .unwrap()
      .then((res) => {
        dispatch(addToast({ type: 'success', message: res.message || 'Coupon applied successfully!' }));
        setCouponInput('');
      })
      .catch((err) => {
        dispatch(addToast({ type: 'error', message: err || 'Invalid coupon code' }));
      })
      .finally(() => setApplyingCoupon(false));
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    dispatch(addToast({ type: 'info', message: 'Coupon removed.' }));
  };

  const handleProceedCheckout = () => {
    if (items.length === 0) {
      dispatch(addToast({ type: 'warning', message: 'Your cart is empty.' }));
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center', minHeight: '65vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-subtle)', marginBottom: '1.5rem' }}>
          <ShoppingBag size={40} />
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.75rem' }}>Your Sports Cart is Empty</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '440px', marginBottom: '2rem' }}>
          Looks like you haven't geared up yet. Explore our pro catalog for tournament footballs, bats, racquets, and runners.
        </p>
        <Link to="/products" className="btn btn-primary btn-lg">
          <span>Start Shopping</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, textTransform: 'uppercase' }}>Shopping Cart</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            You have {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.9rem' }}>
          <ArrowLeft size={16} />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Free Shipping Progress Meter */}
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)',
        padding: '1.25rem 1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 700, color: '#fff' }}>
          <Truck size={18} color="var(--primary)" />
          {isFreeShipping ? (
            <span style={{ color: 'var(--accent-green)' }}>🎉 You have unlocked Free Express Delivery!</span>
          ) : (
            <span>Add <strong style={{ color: 'var(--primary)' }}>${amountToFreeShipping}</strong> more to unlock Free Express Delivery!</span>
          )}
        </div>
        <div style={{ width: '100%', height: '8px', background: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${progressToFreeShipping}%`, height: '100%', background: 'linear-gradient(90deg, #0284C7, var(--primary))', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Main Cart Grid: Items list on left, Summary on right */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
        {/* Left Column: Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map((item) => {
            const unitPrice = parseFloat(item.unit_price || item.product?.final_price || item.product?.price || 0);
            const lineTotal = unitPrice * item.quantity;

            return (
              <div
                key={item.id}
                className="card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  gap: '1.25rem',
                  alignItems: 'center',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}
              >
                {/* Product Image */}
                <div style={{ width: '85px', height: '85px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', background: '#0F172A', flexShrink: 0 }}>
                  <img
                    src={item.product_image || item.product?.primary_image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80'}
                    alt={item.product_name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/products/${item.product_slug || item.product?.slug || item.product_id}`}
                    style={{ fontWeight: 700, fontSize: '1rem', color: '#fff', textDecoration: 'none', display: 'block', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {item.product_name}
                  </Link>

                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-subtle)', marginBottom: '0.5rem' }}>
                    {item.size && <span>Size: <strong style={{ color: 'var(--text-main)' }}>{item.size}</strong></span>}
                    {item.color && <span>Color: <strong style={{ color: 'var(--text-main)' }}>{item.color}</strong></span>}
                  </div>

                  <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 700, fontFamily: 'var(--font-accent)' }}>
                    ${unitPrice.toFixed(2)} each
                  </div>
                </div>

                {/* Quantity Controls */}
                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <button
                    onClick={() => dispatch(updateCartQuantity({ itemId: item.id, quantity: item.quantity - 1 }))}
                    style={{ padding: '6px 10px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1rem' }}
                  >
                    -
                  </button>
                  <span style={{ padding: '0 8px', fontWeight: 700, fontSize: '0.9rem' }}>{item.quantity}</span>
                  <button
                    onClick={() => dispatch(updateCartQuantity({ itemId: item.id, quantity: item.quantity + 1 }))}
                    style={{ padding: '6px 10px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1rem' }}
                  >
                    +
                  </button>
                </div>

                {/* Line Total */}
                <div style={{ minWidth: '80px', textAlign: 'right', fontWeight: 900, fontSize: '1.15rem', color: '#fff', fontFamily: 'var(--font-accent)' }}>
                  ${lineTotal.toFixed(2)}
                </div>

                {/* Remove button */}
                <button
                  onClick={() => dispatch(removeCartItem(item.id))}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-subtle)', cursor: 'pointer', padding: '6px', transition: 'color 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-red)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-subtle)'}
                  title="Remove Item"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right Column: Order Summary & Coupon Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Coupon Code Section */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={16} color="var(--primary)" />
              <span>Apply Promo Coupon</span>
            </h4>

            {appliedCoupon ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(16,185,129,0.12)', border: '1px solid var(--accent-green)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ color: 'var(--accent-green)', fontWeight: 800, fontSize: '0.9rem' }}>
                    Coupon '{appliedCoupon.code}' Applied!
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    -${discountAmount.toFixed(2)} discount applied to order
                  </div>
                </div>
                <button
                  onClick={handleRemoveCoupon}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="e.g. SPORT20 or SUMMER50"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="form-input"
                  style={{ textTransform: 'uppercase', fontSize: '0.9rem' }}
                />
                <button
                  type="submit"
                  disabled={applyingCoupon || !couponInput.trim()}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0 16px', fontWeight: 700 }}
                >
                  {applyingCoupon ? 'Checking...' : 'Apply'}
                </button>
              </form>
            )}

            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '0.6rem' }}>
              Try: <strong>SPORT20</strong> (20% off) or <strong>WELCOME10</strong> (10% off)
            </div>
          </div>

          {/* Order Summary Card */}
          <div className="card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>Order Summary</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Subtotal ({totalItems} items)</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>${numericSubtotal.toFixed(2)}</span>
              </div>

              {appliedCoupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-green)', fontWeight: 600 }}>
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Estimated Delivery</span>
                <span style={{ color: isFreeShipping ? 'var(--accent-green)' : '#fff', fontWeight: 600 }}>
                  {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Estimated Taxes (5%)</span>
                <span style={{ color: '#fff', fontWeight: 600 }}>${taxAmount.toFixed(2)}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', margin: '0.5rem 0', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>Estimated Grand Total</span>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                  ${grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handleProceedCheckout}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-subtle)', marginTop: '1rem' }}>
              <ShieldCheck size={14} color="var(--accent-green)" />
              <span>Safe & Secure 256-bit Encrypted Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
