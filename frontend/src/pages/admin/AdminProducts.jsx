import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { addToast } from '../../redux/slices/uiSlice';
import { useDispatch } from 'react-redux';
import {
  Package, Plus, Search, Edit2, Trash2,
  CheckCircle2, X, Image as ImageIcon, Star, Filter
} from 'lucide-react';

export default function AdminProducts() {
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    brand: '',
    price: '',
    discount_price: '',
    stock: 10,
    short_description: '',
    description: '',
    available_sizes: 'S, M, L, XL',
    available_colors: 'Black, White, Blue',
    image_url: '',
    is_featured: false,
    is_trending: false,
    is_new_arrival: true,
    is_active: true,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (stockFilter) params.stock_status = stockFilter;

      const [prodRes, catRes, brandRes] = await Promise.all([
        adminApi.getProducts(params),
        adminApi.getCategories(),
        adminApi.getBrands ? adminApi.getBrands() : Promise.resolve({ data: [] }),
      ]);
      setProducts(prodRes.data?.results || prodRes.data || []);
      setCategories(catRes.data || []);
      setBrands(brandRes.data || []);
    } catch (err) {
      console.error('Failed to load admin products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, categoryFilter, stockFilter]);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      sku: '',
      category: categories[0]?.id || '',
      brand: brands[0]?.id || '',
      price: '',
      discount_price: '',
      stock: 10,
      short_description: '',
      description: '',
      available_sizes: 'S, M, L, XL',
      available_colors: 'Black, White, Blue',
      image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
      is_featured: false,
      is_trending: false,
      is_new_arrival: true,
      is_active: true,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setFormData({
      name: prod.name,
      sku: prod.sku,
      category: prod.category?.id || prod.category || '',
      brand: prod.brand?.id || prod.brand || '',
      price: prod.price,
      discount_price: prod.discount_price || '',
      stock: prod.stock,
      short_description: prod.short_description || '',
      description: prod.description || '',
      available_sizes: Array.isArray(prod.available_sizes) ? prod.available_sizes.join(', ') : '',
      available_colors: Array.isArray(prod.available_colors) ? prod.available_colors.join(', ') : '',
      image_url: prod.primary_image || '',
      is_featured: prod.is_featured,
      is_trending: prod.is_trending,
      is_new_arrival: prod.is_new_arrival,
      is_active: prod.is_active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: formData.name,
        sku: formData.sku || undefined,
        category: formData.category,
        brand: formData.brand || null,
        price: formData.price,
        discount_price: formData.discount_price || null,
        stock: parseInt(formData.stock),
        short_description: formData.short_description,
        description: formData.description,
        available_sizes: formData.available_sizes.split(',').map((s) => s.trim()).filter(Boolean),
        available_colors: formData.available_colors.split(',').map((c) => c.trim()).filter(Boolean),
        is_featured: formData.is_featured,
        is_trending: formData.is_trending,
        is_new_arrival: formData.is_new_arrival,
        is_active: formData.is_active,
      };

      if (editingProduct) {
        await adminApi.updateProduct(editingProduct.id, payload);
        dispatch(addToast({ type: 'success', message: 'Product updated successfully.' }));
      } else {
        const createRes = await adminApi.createProduct(payload);
        // If image URL supplied, attach primary image
        if (formData.image_url && createRes.data?.id) {
          const form = new FormData();
          form.append('image_url', formData.image_url);
          form.append('is_thumbnail', 'true');
          await adminApi.uploadProductImage(createRes.data.id, form);
        }
        dispatch(addToast({ type: 'success', message: 'Product created successfully.' }));
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to save product.' }));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this product?')) return;
    try {
      await adminApi.deleteProduct(id);
      dispatch(addToast({ type: 'info', message: 'Product deleted.' }));
      loadData();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to delete product.' }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Product Catalog Management</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage pricing, stock levels, variants, images, and category assignments
          </p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={16} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Search by product name, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="form-select"
          style={{ flex: '1 1 180px' }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="form-select"
          style={{ flex: '1 1 160px' }}
        >
          <option value="">All Stock Levels</option>
          <option value="low">Low Stock (&le; 5 units)</option>
          <option value="out">Out of Stock (0 units)</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>Product</th>
              <th style={{ padding: '10px' }}>SKU</th>
              <th style={{ padding: '10px' }}>Category</th>
              <th style={{ padding: '10px' }}>Price</th>
              <th style={{ padding: '10px' }}>Stock</th>
              <th style={{ padding: '10px' }}>Status</th>
              <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--primary)' }}>
                  Loading catalog products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
                  No matching products found.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={p.primary_image || 'https://via.placeholder.com/40'}
                      alt={p.name}
                      style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', background: '#0F172A' }}
                    />
                    <div style={{ fontWeight: 700, color: '#fff' }}>{p.name}</div>
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-subtle)', fontFamily: 'var(--font-accent)', fontWeight: 700 }}>
                    {p.sku}
                  </td>
                  <td style={{ padding: '10px', color: 'var(--text-muted)' }}>
                    {p.category_name || (typeof p.category === 'object' ? p.category?.name : '')}
                  </td>
                  <td style={{ padding: '10px', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                    ${parseFloat(p.discount_price || p.price).toFixed(2)}
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span className={`badge ${p.stock <= 5 ? 'badge-sale' : 'badge-new'}`} style={{ fontSize: '0.7rem' }}>
                      {p.stock} Units
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ fontSize: '0.8rem', color: p.is_active ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 700 }}>
                      {p.is_active ? 'Active' : 'Draft'}
                    </span>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '4px 8px' }}
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '4px 8px' }}
                        title="Delete"
                      >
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

      {/* Product Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '780px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                {editingProduct ? 'Edit Product Details' : 'Create New Sports Product'}
              </h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU (Auto if blank)</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="form-select"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <select
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="form-select"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Regular Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Discount Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.discount_price}
                    onChange={(e) => setFormData({ ...formData, discount_price: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Inventory Stock *</label>
                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Primary Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Available Sizes (comma separated)</label>
                  <input
                    type="text"
                    placeholder="S, M, L, XL or 8, 9, 10"
                    value={formData.available_sizes}
                    onChange={(e) => setFormData({ ...formData, available_sizes: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Available Colors (comma separated)</label>
                  <input
                    type="text"
                    placeholder="Black, Red, White, Blue"
                    value={formData.available_colors}
                    onChange={(e) => setFormData({ ...formData, available_colors: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Short Description / Catchphrase</label>
                <input
                  type="text"
                  placeholder="One sentence summary..."
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Specifications & Description *</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Detailed technical specifications, materials, warranty, ground suitability..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-textarea"
                />
              </div>

              {/* Toggles */}
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <span>Featured On Homepage</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_trending}
                    onChange={(e) => setFormData({ ...formData, is_trending: e.target.checked })}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <span>Trending Pick</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    style={{ accentColor: 'var(--accent-green)' }}
                  />
                  <span>Active (Live in Store)</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ flex: 1 }}>
                  {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
