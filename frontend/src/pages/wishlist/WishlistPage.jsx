import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchWishlist, removeWishlistThunk } from '../../redux/slices/wishlistSlice';
import { addToCart } from '../../redux/slices/cartSlice';
import { addToast } from '../../redux/slices/uiSlice';
import ProductCard from '../../components/product/ProductCard';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { items, loading } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist());
    }
  }, [isAuthenticated, dispatch]);

  const handleMoveToCart = (item) => {
    const prod = item.product;
    if (!prod) return;

    if (prod.stock <= 0) {
      dispatch(addToast({ type: 'warning', message: 'This item is currently out of stock.' }));
      return;
    }

    dispatch(addToCart({
      product_id: prod.id,
      size: prod.available_sizes?.[0] || 'Standard',
      color: prod.available_colors?.[0] || 'Default',
      quantity: 1
    }))
      .unwrap()
      .then(() => {
        dispatch(removeWishlistThunk(prod.id));
        dispatch(addToast({ type: 'success', message: `Moved ${prod.name} to cart!` }));
      })
      .catch((err) => {
        dispatch(addToast({ type: 'error', message: typeof err === 'string' ? err : 'Failed to move to cart' }));
      });
  };

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <Heart size={50} color="var(--accent-red)" style={{ marginBottom: '1.5rem' }} />
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>Login to View Your Wishlist</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Sign in to save your dream sports equipment and track availability.</p>
        <Link to="/login" className="btn btn-primary btn-lg">Log In Now</Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-subtle)', marginBottom: '1.5rem' }}>
          <Heart size={40} />
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.75rem' }}>Your Wishlist is Empty</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '400px', marginBottom: '2rem' }}>
          Explore our sports collection and tap the heart icon on any product to save it here for later.
        </p>
        <Link to="/products" className="btn btn-primary btn-lg">
          <span>Explore Products</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, textTransform: 'uppercase' }}>Saved Wishlist</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          {items.length} saved performance items ready for match day
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
        {items.map((item) => {
          const prod = item.product;
          if (!prod) return null;

          return (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <ProductCard product={prod} />
              <div style={{ marginTop: '0.5rem', display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => handleMoveToCart(item)}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <ShoppingBag size={14} />
                  <span>Move to Cart</span>
                </button>
                <button
                  onClick={() => dispatch(removeWishlistThunk(prod.id))}
                  className="btn btn-danger btn-sm"
                  style={{ padding: '6px 10px' }}
                  title="Remove"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
