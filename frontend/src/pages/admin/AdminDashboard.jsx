import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/api';
import {
  DollarSign, ShoppingCart, Users, Package,
  AlertTriangle, CheckCircle2, Clock, ArrowUpRight, TrendingUp
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((err) => console.error('Failed to load dashboard statistics', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--primary)', fontWeight: 700 }}>
        Loading store analytics...
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const monthlySales = stats?.monthly_sales || [];
  const lowStock = stats?.low_stock_products || [];
  const recentOrders = stats?.recent_orders || [];
  const topSelling = stats?.top_selling_products || [];

  const maxRevenue = Math.max(...monthlySales.map((m) => m.revenue), 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Executive Overview</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Real-time sales, order fulfillment, and inventory metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/admin/products" className="btn btn-primary btn-sm">
            <span>+ Add Product</span>
          </Link>
          <Link to="/admin/orders" className="btn btn-secondary btn-sm">
            <span>View All Orders</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        {/* Total Revenue */}
        <div className="card" style={{ padding: '1.5rem', background: 'var(--bg-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Total Revenue</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
            ${parseFloat(kpis.total_revenue || 0).toFixed(2)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-green)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingUp size={14} />
            <span>Store Gross Volume</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Total Orders</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingCart size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-accent)' }}>
            {kpis.total_orders || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
            {kpis.completed_orders || 0} Delivered
          </div>
        </div>

        {/* Customers */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Athletes / Customers</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.1)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-accent)' }}>
            {kpis.total_customers || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
            Registered Users
          </div>
        </div>

        {/* Pending Orders */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Pending Fulfillment</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(255, 90, 31, 0.1)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-orange)', fontFamily: 'var(--font-accent)' }}>
            {kpis.pending_orders || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
            Requires Dispatch
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Low Stock Items</span>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-red)', fontFamily: 'var(--font-accent)' }}>
            {kpis.low_stock_count || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
            Units &le; 5 In Stock
          </div>
        </div>
      </div>

      {/* Revenue Graph & Top Products Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Monthly Revenue Chart */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Revenue & Sales Trend</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Last 6 Months</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '220px', gap: '1rem', paddingTop: '1rem' }}>
            {monthlySales.map((m, idx) => {
              const heightPct = Math.max(15, (m.revenue / maxRevenue) * 100);

              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                    ${m.revenue.toFixed(0)}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '44px',
                      height: `${heightPct}%`,
                      background: 'linear-gradient(180deg, var(--primary) 0%, rgba(0, 240, 255, 0.2) 100%)',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.4s ease',
                      boxShadow: '0 0 15px rgba(0,240,255,0.2)'
                    }}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>
                    {m.month.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '1.25rem' }}>Top Selling Gear</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {topSelling.map((p, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={p.product_image || 'https://via.placeholder.com/45'}
                  alt={p.product_name}
                  style={{ width: '45px', height: '45px', borderRadius: '6px', objectFit: 'cover', background: '#0F172A' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.product_name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>
                    {p.total_sold} units sold
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)', fontSize: '1rem' }}>
                  ${parseFloat(p.total_revenue).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Orders Table */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Recent Dispatches</h3>
            <Link to="/admin/orders" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700 }}>
              View All
            </Link>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 10px' }}>Order #</th>
                  <th style={{ padding: '8px 10px' }}>Customer</th>
                  <th style={{ padding: '8px 10px' }}>Status</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((ord) => (
                  <tr key={ord.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '10px', fontWeight: 700, color: 'var(--primary)' }}>
                      <Link to="/admin/orders">{ord.order_number}</Link>
                    </td>
                    <td style={{ padding: '10px', color: '#fff' }}>{ord.full_name}</td>
                    <td style={{ padding: '10px' }}>
                      <span className="badge" style={{ fontSize: '0.65rem', borderColor: 'rgba(255,255,255,0.2)' }}>
                        {ord.order_status}
                      </span>
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700 }}>
                      ${parseFloat(ord.total_amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent-red)' }}>Low Inventory Alert</h3>
            <Link to="/admin/products?stock=low" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700 }}>
              Manage Stock
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {lowStock.length === 0 ? (
              <div style={{ color: 'var(--text-subtle)', fontSize: '0.88rem' }}>All inventory levels healthy.</div>
            ) : (
              lowStock.map((prod) => (
                <div key={prod.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>{prod.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>SKU: {prod.sku} • {prod.category}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="badge badge-sale" style={{ background: 'rgba(239,68,68,0.2)', color: '#EF4444' }}>
                      {prod.stock} Left
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
