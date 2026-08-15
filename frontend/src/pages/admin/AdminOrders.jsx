import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { addToast } from '../../redux/slices/uiSlice';
import { useDispatch } from 'react-redux';
import {
  ShoppingCart, Search, Eye, Edit2, CheckCircle2,
  X, Truck, Calendar, MapPin, DollarSign
} from 'lucide-react';

const STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export default function AdminOrders() {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Form for updating status & tracking in modal
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;

      const res = await adminApi.getOrders(params);
      setOrders(res.data?.results || res.data || []);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, search]);

  const handleOpenOrder = (ord) => {
    setSelectedOrder(ord);
    setOrderStatus(ord.order_status);
    setPaymentStatus(ord.payment_status);
    setTrackingNumber(ord.tracking_number || '');
    setShowModal(true);
  };

  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      setUpdatingStatus(true);
      const res = await adminApi.updateOrderStatus(selectedOrder.id, {
        order_status: orderStatus,
        payment_status: paymentStatus,
        tracking_number: trackingNumber,
      });
      dispatch(addToast({ type: 'success', message: `Order #${selectedOrder.order_number} updated to ${orderStatus}.` }));
      setShowModal(false);
      loadOrders();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to update order status.' }));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleQuickStatusChange = async (orderId, newStatus) => {
    try {
      await adminApi.updateOrderStatus(orderId, { order_status: newStatus });
      dispatch(addToast({ type: 'success', message: `Status updated to ${newStatus}` }));
      loadOrders();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to update status.' }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Customer Orders & Fulfillment</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage shipment dispatch, tracking numbers, and delivery timeline statuses
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Search by Order #, customer name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select"
          style={{ flex: '1 1 180px' }}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Order #</th>
              <th style={{ padding: '10px' }}>Customer</th>
              <th style={{ padding: '10px' }}>Items</th>
              <th style={{ padding: '10px' }}>Total Amount</th>
              <th style={{ padding: '10px' }}>Payment</th>
              <th style={{ padding: '10px' }}>Fulfillment Status</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary)' }}>
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                    {ord.order_number}
                  </td>
                  <td style={{ padding: '10px' }}>
                    <div style={{ fontWeight: 700, color: '#fff' }}>{ord.full_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{ord.email}</div>
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                    {ord.items?.length || 0} items
                  </td>
                  <td style={{ padding: '10px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-accent)' }}>
                    ${parseFloat(ord.total_amount).toFixed(2)}
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span className={`badge ${ord.payment_status === 'Paid' ? 'badge-success' : 'badge-sale'}`} style={{ fontSize: '0.68rem' }}>
                      {ord.payment_method} • {ord.payment_status}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <select
                      value={ord.order_status}
                      onChange={(e) => handleQuickStatusChange(ord.id, e.target.value)}
                      className="form-select"
                      style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto', background: 'var(--bg-surface)' }}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleOpenOrder(ord)}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '6px 10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Details & Edit Status Modal */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                  Order Details #{selectedOrder.order_number}
                </h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-subtle)' }}>
                  Placed on {new Date(selectedOrder.created_at).toLocaleString()}
                </span>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            {/* Items in order */}
            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>Ordered Performance Items</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedOrder.items?.map((item) => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.9rem' }}>{item.product_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>
                        Qty: {item.quantity} {item.size && `• Size: ${item.size}`} {item.color && `• Color: ${item.color}`}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                      ${parseFloat(item.total_price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Update Form */}
            <form onSubmit={handleUpdateOrderStatus}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Order Fulfillment Status</label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="form-select"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="form-select"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Courier Tracking Number</label>
                <input
                  type="text"
                  placeholder="e.g. TRK-SPORTS98214"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Close
                </button>
                <button type="submit" disabled={updatingStatus} className="btn btn-primary" style={{ flex: 1 }}>
                  {updatingStatus ? 'Updating...' : 'Update Order & Tracking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
