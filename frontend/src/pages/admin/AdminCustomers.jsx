import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { addToast } from '../../redux/slices/uiSlice';
import { useDispatch } from 'react-redux';
import { Users, Search, UserCheck, UserX, ShoppingBag, Mail, Phone } from 'lucide-react';

export default function AdminCustomers() {
  const dispatch = useDispatch();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      const res = await adminApi.getCustomers(params);
      setCustomers(res.data?.results || res.data || []);
    } catch (err) {
      console.error('Failed to load customers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const handleToggleStatus = async (id) => {
    try {
      const res = await adminApi.toggleCustomerStatus(id);
      dispatch(addToast({ type: 'success', message: res.data.message }));
      loadCustomers();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to toggle customer status.' }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Customer Accounts</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          View customer engagement, order history counts, and account activation statuses
        </p>
      </div>

      {/* Search */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '36px' }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Customer</th>
              <th style={{ padding: '10px' }}>Phone</th>
              <th style={{ padding: '10px' }}>Orders Placed</th>
              <th style={{ padding: '10px' }}>Total Spend</th>
              <th style={{ padding: '10px' }}>Account Status</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary)' }}>
                  Loading customer accounts...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
                  No customer accounts found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--primary)' }}>
                      {c.first_name ? c.first_name[0].toUpperCase() : c.email[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#fff' }}>{c.full_name || c.username}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{c.email}</div>
                    </div>
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                    {c.phone || '—'}
                  </td>
                  <td style={{ padding: '10px', fontWeight: 700, color: '#fff' }}>
                    {c.total_orders || 0} Orders
                  </td>
                  <td style={{ padding: '10px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                    ${parseFloat(c.total_spent || 0).toFixed(2)}
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span className={`badge ${c.is_active ? 'badge-success' : 'badge-sale'}`} style={{ fontSize: '0.68rem' }}>
                      {c.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleToggleStatus(c.id)}
                      className={`btn btn-sm ${c.is_active ? 'btn-danger' : 'btn-secondary'}`}
                      style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                    >
                      {c.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
