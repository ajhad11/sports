import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productApi } from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import { ProductCardSkeleton } from '../../components/common/SkeletonLoader';
import {
  Flame, ArrowRight, ShieldCheck, Zap, TrendingUp, Sparkles,
  Trophy, Star, Award, CheckCircle2, ChevronRight, Play
} from 'lucide-react';
import { FaFutbol, FaRunning, FaDumbbell } from 'react-icons/fa';
import { MdSportsCricket, MdSportsTennis } from 'react-icons/md';
import { GiRunningShoe, GiShuttlecock } from 'react-icons/gi';

export default function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Flash Sale countdown timer
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 35, seconds: 48 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [catsRes, featRes, trendRes, newRes, brandsRes] = await Promise.all([
          productApi.getCategories(),
          productApi.getFeaturedProducts(),
          productApi.getTrendingProducts(),
          productApi.getNewArrivals(),
          productApi.getBrands(),
        ]);
        setCategories(catsRes.data || []);
        setFeaturedProducts(featRes.data || []);
        setTrendingProducts(trendRes.data || []);
        setNewArrivals(newRes.data || []);
        setBrands(brandsRes.data || []);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5rem', overflowX: 'hidden' }}>
      {/* 1. HERO SECTION */}
      <section style={{ position: 'relative', minHeight: '85vh', display: 'flex', alignItems: 'center', background: 'radial-gradient(ellipse at top right, rgba(0,240,255,0.12) 0%, rgba(11,15,25,1) 70%)', padding: '3rem 0' }}>
        <div className="hero-glow" />
        <div className="container" style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', alignItems: 'center' }}>
          {/* Left Hero Content */}
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid rgba(0, 240, 255, 0.3)', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '1.5rem' }}>
              <Zap size={15} />
              <span>Official Match Grade 2026 Collection</span>
            </div>

            <h1 style={{ fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.03em', lineHeight: '1.1', marginBottom: '1.2rem' }}>
              GEAR UP. <br />
              <span style={{ color: 'var(--primary)', textShadow: '0 0 35px rgba(0,240,255,0.4)' }}>PLAY BETTER.</span> <br />
              PERFORM YOUR BEST.
            </h1>

            <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', maxWidth: '520px', lineHeight: '1.6', marginBottom: '2rem' }}>
              Equip yourself with tournament-certified football cleats, hand-crafted cricket willow, carbon racquets, and precision running footwear designed for maximum athletic dominance.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <Link to="/products" className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>Shop All Sports</span>
                <ArrowRight size={20} />
              </Link>
              <Link to="/products?featured=true" className="btn btn-secondary btn-lg">
                <span>Explore Best Deals</span>
              </Link>
            </div>

            {/* Quick Stats Banner */}
            <div style={{ display: 'flex', gap: '2.5rem', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', fontFamily: 'var(--font-accent)' }}>100%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Authentic Brands</div>
              </div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>12+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Sport Disciplines</div>
              </div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--accent-orange)', fontFamily: 'var(--font-accent)' }}>24/7</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Athlete Support</div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Card */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'relative',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg), 0 0 50px rgba(0, 240, 255, 0.15)',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              background: '#0F172A'
            }}>
              <img
                src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80"
                alt="Nike Pro Performance Cleat"
                style={{ width: '100%', height: '480px', objectFit: 'cover' }}
              />

              {/* Floating Deal Card */}
              <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '20px',
                right: '20px',
                background: 'rgba(17, 24, 39, 0.9)',
                backdropFilter: 'blur(12px)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div>
                  <span className="badge badge-new" style={{ marginBottom: '4px' }}>Trending Match Gear</span>
                  <div style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>Nike Phantom GX II Elite FG</div>
                  <div style={{ color: 'var(--primary)', fontWeight: 800, fontFamily: 'var(--font-accent)', fontSize: '1.2rem' }}>$239.99 <span style={{ color: 'var(--text-subtle)', fontSize: '0.85rem', textDecoration: 'line-through' }}>$275.00</span></div>
                </div>
                <Link to="/products/nike-phantom-gx-ii-elite-fg-cleats" className="btn btn-primary btn-sm">
                  <span>View</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SPORTS CATEGORIES */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              Explore Disciplines
            </div>
            <h2>Shop By Sports Category</h2>
          </div>
          <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem' }}>
            <span>View All Sports</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.25rem' }}>
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              className="card card-interactive"
              style={{
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                textDecoration: 'none'
              }}
            >
              <div style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                overflow: 'hidden',
                marginBottom: '1rem',
                border: '2px solid rgba(0,240,255,0.3)',
                background: '#0F172A'
              }}>
                <img
                  src={cat.display_image || cat.image_url || 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=300&q=80'}
                  alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>
                {cat.name}
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
                {cat.product_count || 0} Products
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FLASH DEALS & PROMO COUNTDOWN BANNER */}
      <section className="container">
        <div style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #0F172A 50%, #111827 100%)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid rgba(0,240,255,0.2)',
          padding: '3rem',
          position: 'relative',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2.5rem',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-orange)', fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              <Flame size={18} />
              <span>Limited Matchday Offer</span>
            </div>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '1rem' }}>
              SUMMER FLASH SALE: <br />
              <span style={{ color: 'var(--primary)' }}>UP TO 40% OFF</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Use promo coupon code <strong style={{ color: '#fff', background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '4px' }}>SPORT20</strong> at checkout for an extra 20% off tournament equipment.
            </p>

            {/* Countdown Box */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '10px 16px', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-color)', minWidth: '70px' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>{String(timeLeft.hours).padStart(2, '0')}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Hours</div>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '10px 16px', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-color)', minWidth: '70px' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-accent)' }}>{String(timeLeft.minutes).padStart(2, '0')}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Mins</div>
              </div>
              <div style={{ background: 'var(--bg-surface)', padding: '10px 16px', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border-color)', minWidth: '70px' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--accent-orange)', fontFamily: 'var(--font-accent)' }}>{String(timeLeft.seconds).padStart(2, '0')}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Secs</div>
              </div>
            </div>

            <Link to="/products?sale=true" className="btn btn-primary btn-lg">
              <span>Claim Flash Discounts</span>
              <ArrowRight size={18} />
            </Link>
          </div>

          <div style={{ textAlign: 'center' }}>
            <img
              src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=700&q=80"
              alt="Match Football"
              style={{ maxHeight: '340px', objectFit: 'contain', margin: '0 auto', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.6))' }}
            />
          </div>
        </div>
      </section>

      {/* 4. BEST SELLERS & TRENDING PICKS */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              Top Rated Gear
            </div>
            <h2>Best Selling Equipment</h2>
          </div>
          <Link to="/products?sort=-rating" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem' }}>
            <span>Explore All</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {loading ? (
            Array(4).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
          ) : (
            featuredProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ color: 'var(--accent-green)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              Fresh Season Drops
            </div>
            <h2>New Season Arrivals</h2>
          </div>
          <Link to="/products?new=true" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem' }}>
            <span>See New Drops</span>
            <ChevronRight size={18} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {loading ? (
            Array(4).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
          ) : (
            newArrivals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      {/* 6. AUTHORIZED GLOBAL SPORTS BRANDS */}
      <section className="container" style={{ textAlign: 'center' }}>
        <div style={{ color: 'var(--text-subtle)', fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2rem' }}>
          Authorized Official Global Brands Partner
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '3rem', opacity: 0.85 }}>
          {brands.map((brand) => (
            <Link
              key={brand.id}
              to={`/products?brand=${brand.slug}`}
              style={{
                fontSize: '1.35rem',
                fontWeight: 900,
                color: 'var(--text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                fontFamily: 'var(--font-accent)',
                transition: 'color 0.2s',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
            >
              {brand.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 7. ATHLETE VALUE PROPOSITIONS */}
      <section style={{ background: 'var(--bg-surface)', padding: '4rem 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2.5rem' }}>
          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Trophy size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.35rem' }}>100% Pro-Grade Quality</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                Every racquet, cleat, and ball is tested and certified for regulation tournament gameplay.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Zap size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.35rem' }}>Express Dispatch</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                Orders shipped within 24 hours with live GPS courier timeline tracking.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255, 90, 31, 0.1)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.35rem' }}>30-Day Play Guarantee</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                Hassle-free size exchanges and returns if your performance gear doesn't fit right.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. ATHLETE TESTIMONIALS */}
      <section className="container" style={{ marginBottom: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
            Community Voices
          </div>
          <h2>Trusted By 45,000+ Athletes Worldwide</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', gap: '4px', color: '#F59E0B', marginBottom: '1rem' }}>
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
            </div>
            <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              "The SS Master 5000 English Willow bat arrived knocked in and ready for the weekend league match. The balance and ping are unmatched. Customer service was also top notch."
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#0B0F19' }}>
                MK
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff' }}>Marcus Kane</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Premier League Cricket Captain</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', gap: '4px', color: '#F59E0B', marginBottom: '1rem' }}>
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
            </div>
            <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              "I run 40 miles a week. Finding authentic Nike ZoomX Vaporfly at genuine prices with fast 2-day delivery made SportsGear my go-to store forever."
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-orange), #EF4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fff' }}>
                EL
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff' }}>Elena Rostova</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Marathon Competitor</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', gap: '4px', color: '#F59E0B', marginBottom: '1rem' }}>
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
              <Star size={16} fill="#F59E0B" />
            </div>
            <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              "The Wilson Blade 98 v8 was strung perfectly at 54 lbs right out of the box. Amazing ball pocketing and stability on the baseline."
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-green), #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#0B0F19' }}>
                DA
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff' }}>David Anderson</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>USTA Tennis Competitor</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
