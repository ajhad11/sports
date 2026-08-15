import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { setQuickViewProduct, addToast } from '../../redux/slices/uiSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlistThunk } from '../../redux/slices/wishlistSlice';
import StarRating from './StarRating';
import { X, Heart, ShoppingBag, ArrowRight, ShieldCheck, Check } from 'lucide-react';

export default function QuickViewModal() {
  const product = useSelector((state) => state.ui.quickViewProduct);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const isWishlisted = wishlistItems.some((i) => i.product?.id === product.id || i.product_id === product.id);
  const sizes = product.available_sizes || [];
  const colors = product.available_colors || [];
  const currentSize = selectedSize || sizes[0] || 'Standard';
  const currentColor = selectedColor || colors[0] || 'Default';

  const images = product.images && product.images.length > 0 
    ? product.images.map(img => img.url || img.image_url) 
    : [product.primary_image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'];

  const handleClose = () => {
    dispatch(setQuickViewProduct(null));
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) return;

    dispatch(addToCart({
      product_id: product.id,
      size: currentSize,
      color: currentColor,
      quantity: quantity
    }))
      .unwrap()
      .then(() => {
        setAdded(true);
        dispatch(addToast({ type: 'success', message: `Added ${quantity}x ${product.name} to cart!` }));
        setTimeout(() => setAdded(false), 2000);
      })
      .catch((err) => {
        dispatch(addToast({ type: 'error', message: typeof err === 'string' ? err : 'Failed to add to cart' }));
      });
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px', padding: '2rem' }}>
        {/* Close Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
          <button
            onClick={handleClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Image & Thumbnails */}
          <div>
            <div style={{ width: '100%', height: '320px', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#0F172A', marginBottom: '1rem' }}>
              <img
                src={images[activeImgIndex] || images[0]}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImgIndex(idx)}
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      border: `2px solid ${activeImgIndex === idx ? 'var(--primary)' : 'transparent'}`,
                      background: '#0F172A',
                      cursor: 'pointer',
                      padding: 0
                    }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
              {product.category_name || (typeof product.category === 'object' ? product.category?.name : '')}
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem', lineHeight: '1.25' }}>
              {product.name}
            </h2>

            <div style={{ marginBottom: '0.75rem' }}>
              <StarRating rating={product.rating} reviewCount={product.review_count} size={15} />
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '1rem' }}>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                ${parseFloat(product.final_price || product.price).toFixed(2)}
              </span>
              {product.discount_percentage > 0 && (
                <>
                  <span style={{ fontSize: '1rem', color: 'var(--text-subtle)', textDecoration: 'line-through' }}>
                    ${parseFloat(product.price).toFixed(2)}
                  </span>
                  <span className="badge badge-sale">-{product.discount_percentage}% OFF</span>
                </>
              )}
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem', lineHeight: '1.5' }}>
              {product.short_description || product.description?.slice(0, 140) + '...'}
            </p>

            {/* Size Options */}
            {sizes.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', marginBottom: '0.4rem' }}>
                  Select Size: <span style={{ color: 'var(--primary)' }}>{currentSize}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        background: currentSize === s ? 'var(--primary)' : 'var(--bg-surface)',
                        color: currentSize === s ? 'var(--text-inverse)' : 'var(--text-main)',
                        border: `1px solid ${currentSize === s ? 'var(--primary)' : 'var(--border-color)'}`,
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Actions */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: 'auto', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ padding: '8px 14px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  -
                </button>
                <span style={{ padding: '0 8px', fontWeight: 700 }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ padding: '8px 14px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="btn btn-primary"
                style={{ flex: 1, background: added ? 'var(--accent-green)' : undefined }}
              >
                {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                <span>{added ? 'Added to Cart' : 'Add to Cart'}</span>
              </button>

              <button
                onClick={() => dispatch(toggleWishlistThunk(product.id))}
                className="btn-icon"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  color: isWishlisted ? 'var(--accent-red)' : 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Heart size={20} fill={isWishlisted ? '#EF4444' : 'none'} />
              </button>
            </div>

            {/* Link to Full Details Page */}
            <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
              <Link
                to={`/products/${product.slug || product.id}`}
                onClick={handleClose}
                style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>View Full Product Specifications & Reviews</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
