import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlistThunk } from '../../redux/slices/wishlistSlice';
import { setQuickViewProduct, addToast } from '../../redux/slices/uiSlice';
import StarRating from '../common/StarRating';
import { Heart, ShoppingBag, Eye, Check } from 'lucide-react';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const isWishlisted = wishlistItems.some((item) => item.product?.id === product.id || item.product_id === product.id);

  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.stock <= 0) {
      dispatch(addToast({ type: 'warning', message: 'This item is currently out of stock.' }));
      return;
    }

    setAdding(true);
    const size = product.available_sizes?.[0] || 'Standard';
    const color = product.available_colors?.[0] || 'Default';

    dispatch(addToCart({ product_id: product.id, size, color, quantity: 1 }))
      .unwrap()
      .then(() => {
        setAdded(true);
        dispatch(addToast({ type: 'success', message: `Added ${product.name} to cart!` }));
        setTimeout(() => setAdded(false), 2000);
      })
      .catch((err) => {
        dispatch(addToast({ type: 'error', message: typeof err === 'string' ? err : 'Failed to add to cart' }));
      })
      .finally(() => setAdding(false));
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlistThunk(product.id))
      .unwrap()
      .then((res) => {
        dispatch(addToast({
          type: 'info',
          message: res.is_in_wishlist ? `Saved to your wishlist` : `Removed from wishlist`
        }));
      })
      .catch(() => {
        dispatch(addToast({ type: 'error', message: 'Please login to save items to your wishlist.' }));
      });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(setQuickViewProduct(product));
  };

  const discount = product.discount_percentage || 0;
  const inStock = product.stock > 0;

  return (
    <div
      className="card card-interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '1rem',
        position: 'relative',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-color)',
        overflow: 'hidden'
      }}
    >
      {/* Product Image Box */}
      <div style={{ position: 'relative', width: '100%', paddingTop: '90%', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#0F172A' }}>
        <Link to={`/products/${product.slug || product.id}`}>
          <img
            src={product.primary_image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'}
            alt={product.name}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        </Link>

        {/* Badges Stack */}
        <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', flexDirection: 'column', gap: '6px', zIndex: 2 }}>
          {discount > 0 && (
            <span className="badge badge-sale">-{discount}% OFF</span>
          )}
          {product.is_new_arrival && (
            <span className="badge badge-new">NEW</span>
          )}
          {product.is_trending && (
            <span className="badge badge-trending">TRENDING</span>
          )}
          {!inStock && (
            <span className="badge badge-sale" style={{ background: 'rgba(239,68,68,0.2)', color: '#EF4444', borderColor: '#EF4444' }}>
              OUT OF STOCK
            </span>
          )}
        </div>

        {/* Floating Quick Actions (Wishlist & QuickView) */}
        <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 2 }}>
          <button
            onClick={handleToggleWishlist}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'rgba(17, 24, 39, 0.85)',
              backdropFilter: 'blur(4px)',
              border: '1px solid var(--border-color)',
              color: isWishlisted ? 'var(--accent-red)' : 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart size={18} fill={isWishlisted ? '#EF4444' : 'none'} />
          </button>

          <button
            onClick={handleQuickView}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'rgba(17, 24, 39, 0.85)',
              backdropFilter: 'blur(4px)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            title="Quick View"
          >
            <Eye size={18} />
          </button>
        </div>
      </div>

      {/* Product Content Details */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingTop: '1rem' }}>
        {/* Category and Brand */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <span>{product.brand_name || (typeof product.brand === 'object' ? product.brand?.name : '')}</span>
          <span style={{ color: 'var(--primary)' }}>{product.category_name || (typeof product.category === 'object' ? product.category?.name : '')}</span>
        </div>

        {/* Product Title */}
        <Link
          to={`/products/${product.slug || product.id}`}
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            lineHeight: '1.3',
            marginBottom: '0.5rem',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            height: '2.6rem',
            textDecoration: 'none'
          }}
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div style={{ marginBottom: '0.75rem' }}>
          <StarRating rating={product.rating} reviewCount={product.review_count} size={14} />
        </div>

        {/* Pricing & Stock Footer */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                ${parseFloat(product.final_price || product.price).toFixed(2)}
              </span>
              {discount > 0 && (
                <span style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', textDecoration: 'line-through' }}>
                  ${parseFloat(product.price).toFixed(2)}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.72rem', color: inStock ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 600 }}>
              {inStock ? (product.stock <= 5 ? `Only ${product.stock} left!` : 'In Stock') : 'Out of Stock'}
            </div>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAddToCart}
            disabled={!inStock || adding}
            className={`btn btn-sm ${added ? 'btn-secondary' : 'btn-primary'}`}
            style={{
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              borderRadius: 'var(--radius-md)',
              background: added ? 'var(--accent-green)' : undefined,
              color: added ? '#fff' : undefined,
            }}
          >
            {added ? (
              <>
                <Check size={16} />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={16} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
