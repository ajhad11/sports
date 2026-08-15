import React from 'react';
import { Filter, RotateCcw, Check, Star } from 'lucide-react';

export default function ProductFilter({
  categories = [],
  brands = [],
  selectedCategory = '',
  onSelectCategory,
  selectedBrand = '',
  onSelectBrand,
  priceRange = { min: 0, max: 1000 },
  onPriceChange,
  selectedSizes = [],
  onToggleSize,
  selectedColors = [],
  onToggleColor,
  minRating = 0,
  onRatingChange,
  inStockOnly = false,
  onToggleInStock,
  onResetFilters,
}) {
  const commonSizes = ['S', 'M', 'L', 'XL', '7', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12', 'Standard'];
  const commonColors = ['Black', 'White', 'Blue', 'Red', 'Green', 'Gold', 'Amber', 'Yellow'];

  return (
    <aside style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-lg)',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1.05rem', color: '#fff' }}>
          <Filter size={18} color="var(--primary)" />
          <span>Filters</span>
        </div>
        <button
          onClick={onResetFilters}
          className="btn btn-sm btn-outline"
          style={{ padding: '4px 8px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Sports Category
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
          <button
            onClick={() => onSelectCategory('')}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              background: !selectedCategory ? 'rgba(0,240,255,0.1)' : 'transparent',
              color: !selectedCategory ? 'var(--primary)' : 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.88rem',
              fontWeight: !selectedCategory ? 700 : 500,
              textAlign: 'left'
            }}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.slug)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                background: selectedCategory === cat.slug ? 'rgba(0,240,255,0.1)' : 'transparent',
                color: selectedCategory === cat.slug ? 'var(--primary)' : 'var(--text-muted)',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: selectedCategory === cat.slug ? 700 : 500,
                textAlign: 'left'
              }}
            >
              <span>{cat.name}</span>
              {cat.product_count !== undefined && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>({cat.product_count})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Brand
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
          <button
            onClick={() => onSelectBrand('')}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              background: !selectedBrand ? 'rgba(0,240,255,0.1)' : 'transparent',
              color: !selectedBrand ? 'var(--primary)' : 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.88rem',
              fontWeight: !selectedBrand ? 700 : 500,
              textAlign: 'left'
            }}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => onSelectBrand(brand.slug)}
              style={{
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                background: selectedBrand === brand.slug ? 'rgba(0,240,255,0.1)' : 'transparent',
                color: selectedBrand === brand.slug ? 'var(--primary)' : 'var(--text-muted)',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.88rem',
                fontWeight: selectedBrand === brand.slug ? 700 : 500,
                textAlign: 'left'
              }}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Price Range (${priceRange.min} - ${priceRange.max})
        </h4>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="number"
            min="0"
            max="1000"
            value={priceRange.min}
            onChange={(e) => onPriceChange({ ...priceRange, min: Number(e.target.value) })}
            className="form-input"
            style={{ padding: '6px 8px', fontSize: '0.85rem' }}
            placeholder="Min"
          />
          <span style={{ color: 'var(--text-subtle)' }}>to</span>
          <input
            type="number"
            min="0"
            max="1000"
            value={priceRange.max}
            onChange={(e) => onPriceChange({ ...priceRange, max: Number(e.target.value) })}
            className="form-input"
            style={{ padding: '6px 8px', fontSize: '0.85rem' }}
            placeholder="Max"
          />
        </div>
      </div>

      {/* Sizes Filter */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Size
        </h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {commonSizes.map((s) => {
            const isSelected = selectedSizes.includes(s);
            return (
              <button
                key={s}
                onClick={() => onToggleSize(s)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                  background: isSelected ? 'var(--primary)' : 'var(--bg-surface)',
                  color: isSelected ? 'var(--text-inverse)' : 'var(--text-main)',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Colors Filter */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Color
        </h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {commonColors.map((c) => {
            const isSelected = selectedColors.includes(c);
            return (
              <button
                key={c}
                onClick={() => onToggleColor(c)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                  background: isSelected ? 'rgba(0,240,255,0.15)' : 'var(--bg-surface)',
                  color: isSelected ? 'var(--primary)' : 'var(--text-main)',
                }}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimum Rating */}
      <div>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Customer Rating
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[4, 3, 2].map((stars) => (
            <button
              key={stars}
              onClick={() => onRatingChange(minRating === stars ? 0 : stars)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
                background: minRating === stars ? 'rgba(245,158,11,0.15)' : 'transparent',
                color: minRating === stars ? 'var(--accent-gold)' : 'var(--text-muted)',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', color: '#F59E0B' }}>
                {Array.from({ length: stars }).map((_, i) => (
                  <Star key={i} size={14} fill="#F59E0B" />
                ))}
              </div>
              <span>& above</span>
            </button>
          ))}
        </div>
      </div>

      {/* In-Stock Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>In Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onToggleInStock(e.target.checked)}
          style={{ width: '18px', height: '18px', accentColor: 'var(--primary)', cursor: 'pointer' }}
        />
      </div>
    </aside>
  );
}
