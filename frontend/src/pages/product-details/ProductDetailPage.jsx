import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { productApi } from '../../services/api';
import { addToCart } from '../../redux/slices/cartSlice';
import { toggleWishlistThunk } from '../../redux/slices/wishlistSlice';
import { addToast } from '../../redux/slices/uiSlice';
import StarRating from '../../components/common/StarRating';
import ProductCard from '../../components/product/ProductCard';
import {
  Heart, ShoppingBag, Zap, ShieldCheck, Truck, RotateCcw,
  Check, Star, ChevronRight, CheckCircle2, MessageSquarePlus, Share2
} from 'lucide-react';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'specs' | 'reviews' | 'shipping'
  const [added, setAdded] = useState(false);

  // Review Form state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const res = await productApi.getProductDetail(idOrSlug);
        setProduct(res.data);
        if (res.data?.available_sizes?.length > 0) {
          setSelectedSize(res.data.available_sizes[0]);
        }
        if (res.data?.available_colors?.length > 0) {
          setSelectedColor(res.data.available_colors[0]);
        }

        // Fetch related products
        const relRes = await productApi.getRelatedProducts(idOrSlug);
        setRelatedProducts(relRes.data || []);
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
    window.scrollTo(0, 0);
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--primary)', fontWeight: 700 }}>
          Loading performance equipment...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <h2>Product Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>The product you requested does not exist or has been discontinued.</p>
        <Link to="/products" className="btn btn-primary">Browse All Sports Gear</Link>
      </div>
    );
  }

  const isWishlisted = wishlistItems.some((i) => i.product?.id === product.id || i.product_id === product.id);
  const images = product.images && product.images.length > 0 
    ? product.images.map(img => img.url || img.image_url) 
    : [product.primary_image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'];

  const discount = product.discount_percentage || 0;
  const inStock = product.stock > 0;
  const savings = product.discount_price && product.price > product.discount_price 
    ? (parseFloat(product.price) - parseFloat(product.discount_price)).toFixed(2) 
    : 0;

  const handleAddToCart = () => {
    if (!inStock) return;
    dispatch(addToCart({
      product_id: product.id,
      size: selectedSize || (product.available_sizes?.[0] || 'Standard'),
      color: selectedColor || (product.available_colors?.[0] || 'Default'),
      quantity: quantity
    }))
      .unwrap()
      .then(() => {
        setAdded(true);
        dispatch(addToast({ type: 'success', message: `Added ${quantity}x ${product.name} to cart!` }));
        setTimeout(() => setAdded(false), 2000);
      })
      .catch((err) => {
        dispatch(addToast({ type: 'error', message: typeof err === 'string' ? err : 'Failed to add item to cart' }));
      });
  };

  const handleBuyNow = () => {
    if (!inStock) return;
    navigate('/checkout', {
      state: {
        directItem: {
          product_id: product.id,
          name: product.name,
          image: product.primary_image,
          price: product.final_price,
          size: selectedSize || (product.available_sizes?.[0] || 'Standard'),
          color: selectedColor || (product.available_colors?.[0] || 'Default'),
          quantity: quantity
        }
      }
    });
  };

  const handleToggleWishlist = () => {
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

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(addToast({ type: 'error', message: 'Please login to write a review.' }));
      return;
    }
    try {
      setSubmittingReview(true);
      await productApi.addProductReview(product.id, {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment
      });
      dispatch(addToast({ type: 'success', message: 'Review submitted successfully! Thank you for your feedback.' }));
      setShowReviewModal(false);
      setReviewTitle('');
      setReviewComment('');
      // Reload product detail to update review list
      const res = await productApi.getProductDetail(idOrSlug);
      setProduct(res.data);
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.non_field_errors?.[0] || 'Failed to submit review' }));
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      {/* Breadcrumb Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-subtle)', marginBottom: '2rem' }}>
        <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
        <ChevronRight size={14} />
        <Link to={`/products?category=${product.category?.slug}`} style={{ color: 'var(--text-muted)' }}>
          {product.category?.name}
        </Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{product.name}</span>
      </div>

      {/* Main Product Presentation Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>
        {/* Left: Gallery */}
        <div>
          <div style={{
            position: 'relative',
            width: '100%',
            height: '460px',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            background: '#0F172A',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-md)',
            marginBottom: '1rem'
          }}>
            <img
              src={images[activeImgIndex] || images[0]}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {/* Badges */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 2 }}>
              {discount > 0 && <span className="badge badge-sale">-{discount}% OFF</span>}
              {product.is_new_arrival && <span className="badge badge-new">NEW</span>}
              {product.is_trending && <span className="badge badge-trending">TRENDING</span>}
            </div>
          </div>

          {/* Thumbnail list */}
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIndex(idx)}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: `2px solid ${activeImgIndex === idx ? 'var(--primary)' : 'var(--border-color)'}`,
                    background: '#0F172A',
                    cursor: 'pointer',
                    padding: 0,
                    flexShrink: 0
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Buy Box & Specs */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Brand & SKU */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {product.brand?.name || 'SPORTSGEAR'}
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontFamily: 'var(--font-accent)', fontWeight: 700 }}>
              SKU: {product.sku}
            </span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '0.75rem', lineHeight: '1.2' }}>
            {product.name}
          </h1>

          {/* Ratings link */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.25rem' }}>
            <StarRating rating={product.rating} reviewCount={product.review_count} size={18} />
            <button
              onClick={() => setActiveTab('reviews')}
              style={{ fontSize: '0.85rem', color: 'var(--primary)', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Read Customer Reviews
            </button>
          </div>

          {/* Price Box */}
          <div style={{ padding: '1.25rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '0.3rem' }}>
              <span style={{ fontSize: '2.2rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                ${parseFloat(product.final_price || product.price).toFixed(2)}
              </span>
              {discount > 0 && (
                <span style={{ fontSize: '1.2rem', color: 'var(--text-subtle)', textDecoration: 'line-through' }}>
                  ${parseFloat(product.price).toFixed(2)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-green)', fontWeight: 600 }}>
                You save ${savings} ({discount}% instant discount)
              </div>
            )}
          </div>

          {/* Short Bio */}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            {product.short_description || product.description?.slice(0, 160) + '...'}
          </p>

          {/* Size Selector */}
          {product.available_sizes?.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 700, color: '#fff', marginBottom: '0.6rem' }}>
                <span>Select Size: <strong style={{ color: 'var(--primary)' }}>{selectedSize}</strong></span>
                <span style={{ color: 'var(--text-subtle)', cursor: 'pointer' }}>Size Guide</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {product.available_sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      border: selectedSize === s ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      background: selectedSize === s ? 'var(--primary)' : 'var(--bg-surface)',
                      color: selectedSize === s ? 'var(--text-inverse)' : 'var(--text-main)',
                      transition: 'all 0.15s'
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selector */}
          {product.available_colors?.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff', marginBottom: '0.6rem' }}>
                Color: <strong style={{ color: 'var(--primary)' }}>{selectedColor}</strong>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {product.available_colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      border: selectedColor === c ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      background: selectedColor === c ? 'rgba(0,240,255,0.15)' : 'var(--bg-surface)',
                      color: selectedColor === c ? 'var(--primary)' : 'var(--text-main)',
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock Indicator & Quantity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ padding: '10px 18px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                -
              </button>
              <span style={{ padding: '0 12px', fontWeight: 800, fontSize: '1.1rem' }}>{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                style={{ padding: '10px 18px', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                +
              </button>
            </div>

            <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
              {inStock ? (
                <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={16} />
                  In Stock ({product.stock} units available)
                </span>
              ) : (
                <span style={{ color: 'var(--accent-red)' }}>Out of Stock</span>
              )}
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className="btn btn-primary btn-lg"
              style={{ flex: '1 1 200px', background: added ? 'var(--accent-green)' : undefined }}
            >
              {added ? <Check size={20} /> : <ShoppingBag size={20} />}
              <span>{added ? 'Added to Cart' : 'Add to Cart'}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={!inStock}
              className="btn btn-accent btn-lg"
              style={{ flex: '1 1 180px' }}
            >
              <Zap size={20} />
              <span>Buy Now</span>
            </button>

            <button
              onClick={handleToggleWishlist}
              className="btn-icon btn-lg"
              style={{
                width: '56px',
                height: '56px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                color: isWishlisted ? 'var(--accent-red)' : 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="Save to Wishlist"
            >
              <Heart size={24} fill={isWishlisted ? '#EF4444' : 'none'} />
            </button>
          </div>

          {/* Guarantee Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <Truck size={18} color="var(--primary)" />
              <span>Free Delivery</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={18} color="var(--accent-green)" />
              <span>100% Genuine</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <RotateCcw size={18} color="var(--accent-orange)" />
              <span>30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Information Tabs */}
      <div style={{ marginBottom: '5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '2rem', overflowX: 'auto' }}>
          {[
            { id: 'description', label: 'Description & Features' },
            { id: 'specs', label: 'Technical Specifications' },
            { id: 'reviews', label: `Reviews (${product.reviews?.length || product.review_count || 0})` },
            { id: 'shipping', label: 'Shipping & Delivery' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '12px 20px',
                fontSize: '1rem',
                fontWeight: 700,
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                background: 'transparent',
                border: 'none',
                borderBottom: `3px solid ${activeTab === tab.id ? 'var(--primary)' : 'transparent'}`,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Description */}
        {activeTab === 'description' && (
          <div className="card" style={{ padding: '2rem', lineHeight: '1.8', color: '#E2E8F0', fontSize: '1rem' }}>
            <p style={{ whiteSpace: 'pre-line' }}>{product.description}</p>
          </div>
        )}

        {/* Tab 2: Specifications */}
        {activeTab === 'specs' && (
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>Product Technical Specs</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--text-subtle)', fontWeight: 600, width: '35%' }}>Brand</td>
                  <td style={{ padding: '12px 16px', color: '#fff', fontWeight: 600 }}>{product.brand?.name}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--text-subtle)', fontWeight: 600 }}>Category</td>
                  <td style={{ padding: '12px 16px', color: '#fff', fontWeight: 600 }}>{product.category?.name}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--text-subtle)', fontWeight: 600 }}>SKU Code</td>
                  <td style={{ padding: '12px 16px', color: '#fff', fontWeight: 600 }}>{product.sku}</td>
                </tr>
                {product.specifications && Object.entries(product.specifications).map(([key, val]) => (
                  <tr key={key} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px 16px', color: 'var(--text-subtle)', fontWeight: 600 }}>{key}</td>
                    <td style={{ padding: '12px 16px', color: '#fff', fontWeight: 600 }}>{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Reviews */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {/* Rating Breakdown */}
            <div className="card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Overall Customer Rating</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>
                  {product.rating?.toFixed(1) || '0.0'}
                </div>
                <div>
                  <StarRating rating={product.rating} size={20} />
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
                    Based on {product.review_count || 0} athlete reviews
                  </div>
                </div>
              </div>

              {/* Rating Bars */}
              {product.rating_distribution && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = product.rating_distribution[stars] || 0;
                    const pct = product.review_count > 0 ? (count / product.review_count) * 100 : 0;
                    return (
                      <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.82rem' }}>
                        <span style={{ width: '45px', color: 'var(--text-muted)' }}>{stars} Star</span>
                        <div style={{ flex: 1, height: '8px', background: 'var(--bg-surface)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${pct}%`, height: '100%', background: '#F59E0B' }} />
                        </div>
                        <span style={{ width: '30px', textAlign: 'right', color: 'var(--text-subtle)' }}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                onClick={() => setShowReviewModal(true)}
                className="btn btn-primary"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <MessageSquarePlus size={18} />
                <span>Write a Product Review</span>
              </button>
            </div>

            {/* Reviews List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.map((r) => (
                  <div key={r.id} className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', color: 'var(--primary)' }}>
                          {r.user_name?.[0] || 'U'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>{r.user_name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>{new Date(r.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <StarRating rating={r.rating} size={14} />
                    </div>
                    {r.title && <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem', marginBottom: '0.4rem' }}>{r.title}</div>}
                    <p style={{ fontSize: '0.9rem', color: '#CBD5E1', lineHeight: '1.5' }}>{r.comment}</p>
                  </div>
                ))
              ) : (
                <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
                  <Star size={40} color="var(--text-subtle)" style={{ marginBottom: '1rem' }} />
                  <h4 style={{ color: '#fff', marginBottom: '0.5rem' }}>No Reviews Yet</h4>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Be the first athlete to review this performance gear.</p>
                  <button onClick={() => setShowReviewModal(true)} className="btn btn-secondary btn-sm">
                    Write First Review
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Shipping Info */}
        {activeTab === 'shipping' && (
          <div className="card" style={{ padding: '2rem', lineHeight: '1.8', color: '#E2E8F0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>Global Athletic Logistics</h3>
            <p style={{ marginBottom: '1rem' }}>
              All orders are dispatched from our climate-controlled performance sports warehouses within 24 hours. Orders over $50 receive complimentary Express Courier tracking.
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
              <li><strong>Domestic Express:</strong> 2–4 Business Days</li>
              <li><strong>Standard Shipping:</strong> 4–7 Business Days ($5.99 flat rate for orders under $50)</li>
              <li><strong>Hassle-Free Returns:</strong> 30 Days from delivery for unworn gear in original packaging</li>
            </ul>
          </div>
        )}
      </div>

      {/* Review Modal Form */}
      {showReviewModal && (
        <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Write a Product Review</h3>
              <button onClick={() => setShowReviewModal(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                &times;
              </button>
            </div>

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Your Rating (1 to 5 Stars)</label>
                <div style={{ padding: '8px 0' }}>
                  <StarRating rating={reviewRating} size={28} interactive onChange={(r) => setReviewRating(r)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Review Headline / Summary</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Excellent traction and light on court"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Your Detailed Experience</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Share details about performance, durability, fit, and court feel..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowReviewModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" disabled={submittingReview} className="btn btn-primary" style={{ flex: 1 }}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: '5rem' }}>
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              Complete Your Kit
            </div>
            <h2>Related Performance Gear</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {relatedProducts.slice(0, 4).map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
