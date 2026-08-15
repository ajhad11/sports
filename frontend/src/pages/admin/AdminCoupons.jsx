import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { addToast } from '../../redux/slices/uiSlice';
import { useDispatch } from 'react-redux';
import { Ticket, Plus, Edit2, Trash2, X, CheckCircle2 } from 'lucide-react';

export default function AdminCoupons() {
  const dispatch = useDispatch();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'PERCENTAGE',
    discount_value: '15.00',
    min_order_amount: '40.00',
    max_discount: '50.00',
    usage_limit: 100,
    is_active: true,
  });

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCoupons();
      setCoupons(res.data?.results || res.data || []);
    } catch (err) {
      console.error('Failed to load coupons', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData({
      code: '',
      discount_type: 'PERCENTAGE',
      discount_value: '20.00',
      min_order_amount: '50.00',
      max_discount: '50.00',
      usage_limit: 200,
      is_active: true,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (cp) => {
    setEditingCoupon(cp);
    setFormData({
      code: cp.code,
      discount_type: cp.discount_type,
      discount_value: cp.discount_value,
      min_order_amount: cp.min_order_amount,
      max_discount: cp.max_discount || '',
      usage_limit: cp.usage_limit,
      is_active: cp.is_active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        code: formData.code.trim().toUpperCase(),
        max_discount: formData.max_discount || null,
      };

      if (editingCoupon) {
        await adminApi.updateCoupon(editingCoupon.id, payload);
        dispatch(addToast({ type: 'success', message: 'Coupon updated.' }));
      } else {
        await adminApi.createCoupon(payload);
        dispatch(addToast({ type: 'success', message: 'Coupon created.' }));
      }
      setShowModal(false);
      loadCoupons();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to save coupon.' }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await adminApi.deleteCoupon(id);
      dispatch(addToast({ type: 'info', message: 'Coupon deleted.' }));
      loadCoupons();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to delete coupon.' }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Promotional Coupon Codes</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Configure percentage discounts, flat reductions, and cart qualification thresholds
          </p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} />
          <span>Create New Coupon</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Coupon Code</th>
              <th style={{ padding: '10px' }}>Discount Type</th>
              <th style={{ padding: '10px' }}>Value</th>
              <th style={{ padding: '10px' }}>Min Order</th>
              <th style={{ padding: '10px' }}>Usage / Limit</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary)' }}>
                  Loading coupon rules...
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
                  No coupons configured.
                </td>
              </tr>
            ) : (
              coupons.map((cp) => (
                <tr key={cp.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 10px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)', fontSize: '1.1rem' }}>
                    {cp.code}
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                    {cp.discount_type === 'PERCENTAGE' ? 'Percentage (%)' : 'Flat Amount ($)'}
                  </td>
                  <td style={{ padding: '10px', fontWeight: 800, color: '#fff' }}>
                    {cp.discount_type === 'PERCENTAGE' ? `${cp.discount_value}%` : `$${cp.discount_value}`}
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-subtle)' }}>
                    ${parseFloat(cp.min_order_amount).toFixed(2)}
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                    {cp.times_used} / {cp.usage_limit} used
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span className={`badge ${cp.is_active ? 'badge-success' : 'badge-sale'}`} style={{ fontSize: '0.68rem' }}>
                      {cp.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleOpenEdit(cp)} className="btn btn-secondary btn-sm" style={{ padding: '4px 8px' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(cp.id)} className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
                {editingCoupon ? 'Edit Coupon' : 'Create Promotional Coupon'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FLASH25"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="form-input"
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Discount Type</label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                    className="form-select"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Flat Amount ($)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Discount Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.discount_value}
                    onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Min Order Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.min_order_amount}
                    onChange={(e) => setFormData({ ...formData, min_order_amount: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Max Discount Cap ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Optional cap"
                    value={formData.max_discount}
                    onChange={(e) => setFormData({ ...formData, max_discount: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Total Usage Limit</label>
                  <input
                    type="number"
                    value={formData.usage_limit}
                    onChange={(e) => setFormData({ ...formData, usage_limit: parseInt(e.target.value) })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <span>Active & Redeemable</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
