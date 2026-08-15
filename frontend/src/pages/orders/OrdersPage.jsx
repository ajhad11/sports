import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { orderApi } from '../../services/api';
import {
  Package, Truck, Clock, CheckCircle2, AlertCircle,
  ExternalLink, ChevronRight, X, Calendar, MapPin, CreditCard
} from 'lucide-react';

const ORDER_STEPS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

export default function OrdersPage() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      orderApi.getOrders()
        .then((res) => {
          setOrders(res.data?.results || res.data || []);
        })
        .catch((err) => console.error('Failed to load orders', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center', minHeight: '60vh' }}>
        <Package size={50} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>Login to View Orders</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Please log in to view your match gear order history and track deliveries.</p>
        <Link to="/login" className="btn btn-primary btn-lg">Log In Now</Link>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'var(--accent-green)';
      case 'Shipped':
      case 'Out for Delivery': return 'var(--primary)';
      case 'Processing':
      case 'Packed':
      case 'Confirmed': return 'var(--accent-gold)';
      case 'Cancelled': return 'var(--accent-red)';
      default: return 'var(--text-subtle)';
    }
  };

  const getActiveStepIndex = (status) => {
    const idx = ORDER_STEPS.indexOf(status);
    return idx !== -1 ? idx : 0;
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, textTransform: 'uppercase' }}>My Order History</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Track recent equipment dispatches, delivery statuses, and invoices
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--primary)' }}>
          Loading your athletic orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <Package size={50} color="var(--text-subtle)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>No Orders Placed Yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>You have not placed any orders yet. Ready to gear up?</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map((order) => {
            const statusColor = getStatusColor(order.order_status);

            return (
              <div
                key={order.id}
                className="card"
                style={{
                  padding: '1.75rem',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)'
                }}
              >
                {/* Order Top Bar */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-accent)' }}>
                        Order #{order.order_number}
                      </span>
                      <span
                        className="badge"
                        style={{
                          background: `rgba(255,255,255,0.05)`,
                          borderColor: statusColor,
                          color: statusColor,
                        }}
                      >
                        {order.order_status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-subtle)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} />
                      <span>Placed on {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Total Amount</div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                        ${parseFloat(order.total_amount).toFixed(2)}
                      </div>
                    </div>

                    <button
                      onClick={() => setTrackingOrder(order)}
                      className="btn btn-primary btn-sm"
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Truck size={16} />
                      <span>Track Order</span>
                    </button>
                  </div>
                </div>

                {/* Ordered Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {order.items?.map((item) => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <img
                        src={item.product_image || 'https://via.placeholder.com/50'}
                        alt={item.product_name}
                        style={{ width: '50px', height: '50px', borderRadius: 'var(--radius-sm)', objectFit: 'cover', background: '#0F172A' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}>{item.product_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                          Qty: {item.quantity} {item.size && `• Size: ${item.size}`} {item.color && `• Color: ${item.color}`}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                        ${parseFloat(item.total_price).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer with Tracking info if available */}
                {order.tracking_number && (
                  <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-subtle)' }}>
                      Tracking Number: <strong style={{ color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>{order.tracking_number}</strong>
                    </span>
                    <span style={{ color: 'var(--text-subtle)' }}>
                      Payment: <strong>{order.payment_method} ({order.payment_status})</strong>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TRACKING TIMELINE MODAL */}
      {trackingOrder && (
        <div className="modal-overlay" onClick={() => setTrackingOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px', padding: '2.5rem' }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Order Tracking Timeline</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                  Order #{trackingOrder.order_number} {trackingOrder.tracking_number && `• ${trackingOrder.tracking_number}`}
                </div>
              </div>
              <button
                onClick={() => setTrackingOrder(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Stepper Timeline Visual */}
            <div style={{ margin: '2rem 0', padding: '1rem 0' }}>
              {trackingOrder.order_status === 'Cancelled' ? (
                <div style={{ padding: '1rem', background: 'rgba(239,68,68,0.15)', border: '1px solid var(--accent-red)', borderRadius: 'var(--radius-md)', color: 'var(--accent-red)', textAlign: 'center', fontWeight: 700 }}>
                  This order has been cancelled.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
                  {ORDER_STEPS.map((step, idx) => {
                    const currentIdx = getActiveStepIndex(trackingOrder.order_status);
                    const isCompleted = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;

                    return (
                      <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', position: 'relative' }}>
                        <div style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: isCompleted ? 'var(--primary)' : 'var(--bg-surface)',
                          color: isCompleted ? 'var(--text-inverse)' : 'var(--text-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          zIndex: 2,
                          boxShadow: isCurrent ? '0 0 15px rgba(0,240,255,0.6)' : 'none'
                        }}>
                          {isCompleted ? <CheckCircle2 size={18} /> : idx + 1}
                        </div>

                        <div>
                          <div style={{ fontWeight: isCurrent ? 800 : 600, color: isCompleted ? '#fff' : 'var(--text-subtle)', fontSize: '0.95rem' }}>
                            {step}
                          </div>
                          {isCurrent && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600 }}>
                              Current Status
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Shipping Info Snapshot */}
            <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: 'var(--radius-md)', fontSize: '0.88rem' }}>
              <div style={{ fontWeight: 700, color: '#fff', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={16} color="var(--primary)" />
                <span>Shipping Address</span>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {trackingOrder.full_name} • {trackingOrder.phone}<br />
                {trackingOrder.shipping_address_data?.address_line1}, {trackingOrder.shipping_address_data?.city}, {trackingOrder.shipping_address_data?.state} {trackingOrder.shipping_address_data?.pincode}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
