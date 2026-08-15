import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { addToast } from '../../redux/slices/uiSlice';
import { productApi } from '../../services/api';
import {
  Search, Heart, ShoppingBag, User as UserIcon,
  Menu, X, ChevronDown, ShieldCheck, Package, MapPin, LogOut, Flame, Sparkles
} from 'lucide-react';
import { FaFutbol, FaRunning, FaDumbbell } from 'react-icons/fa';
import { MdSportsCricket, MdSportsTennis } from 'react-icons/md';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin } = useSelector((state) => state.auth);
  const { totalItems } = useSelector((state) => state.cart);
  const { items: wishlistItems } = useSelector((state) => state.wishlist);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    // Fetch categories for navbar
    productApi.getCategories().then((res) => {
      setCategories(res.data || []);
    }).catch(() => {});
  }, []);

  // Handle Search Suggestions with debouncing
  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const timer = setTimeout(() => {
        productApi.getSearchSuggestions(searchQuery).then((res) => {
          setSuggestions(res.data || []);
          setShowSuggestions(true);
        }).catch(() => {});
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowSuggestions(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(addToast({ type: 'info', message: 'You have been logged out.' }));
    navigate('/');
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(11, 15, 25, 0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid var(--border-color)' }}>
      {/* Promo Bar */}
      <div style={{ background: 'linear-gradient(90deg, #0284C7, #00F0FF, #10B981)', padding: '6px 1rem', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#0B0F19', letterSpacing: '0.04em' }}>
        <span>⚡ FLASH SALE: USE CODE <strong>SPORT20</strong> FOR 20% OFF | FREE SHIPPING OVER $50!</span>
      </div>

      {/* Main Navbar */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '74px', gap: '1.5rem' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #00F0FF, #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B0F19', boxShadow: '0 0 15px rgba(0,240,255,0.4)' }}>
            <Flame size={24} strokeWidth={2.5} />
          </div>
          <div>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.03em', color: '#FFF' }}>
              SPORTS<span style={{ color: 'var(--primary)' }}>GEAR</span>
            </span>
            <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em', color: 'var(--text-subtle)', textTransform: 'uppercase', marginTop: '-3px' }}>
              PRO ATHLETICS
            </span>
          </div>
        </Link>

        {/* Live Search Bar (Desktop) */}
        <div ref={searchRef} style={{ flex: '1', maxWidth: '480px', position: 'relative' }} className="hidden-mobile">
          <form onSubmit={handleSearchSubmit}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-subtle)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Search cleats, bats, racquets, shoes, gym gear..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 42px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  color: 'var(--text-main)',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
              />
            </div>
          </form>

          {/* Search Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              left: 0,
              right: 0,
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
              zIndex: 1000
            }}>
              <div style={{ padding: '8px 12px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', borderBottom: '1px solid var(--border-color)' }}>
                Matching Products ({suggestions.length})
              </div>
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.slug || item.id}`}
                  onClick={() => setShowSuggestions(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    textDecoration: 'none',
                    transition: 'background 0.15s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <img src={item.image || 'https://via.placeholder.com/40'} alt={item.name} style={{ width: '38px', height: '38px', objectFit: 'cover', borderRadius: '6px' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.category}</div>
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>${parseFloat(item.price).toFixed(2)}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Actions Nav (Wishlist, Cart, User, Admin) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          {/* Admin Direct Button (Visible if admin) */}
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              className="btn btn-sm btn-outline"
              style={{ borderColor: 'var(--primary)', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ShieldCheck size={16} />
              <span>Admin Portal</span>
            </Link>
          )}

          {/* Wishlist Button */}
          <Link
            to="/wishlist"
            className="btn-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
            }}
            title="Wishlist"
          >
            <Heart size={20} />
            {wishlistItems?.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--accent-orange)',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: 700,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {/* Shopping Cart Button */}
          <Link
            to="/cart"
            className="btn-icon"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              background: 'var(--bg-surface)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
            }}
            title="Shopping Cart"
          >
            <ShoppingBag size={20} />
            {totalItems > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--primary)',
                color: 'var(--text-inverse)',
                fontSize: '0.7rem',
                fontWeight: 800,
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 8px rgba(0, 240, 255, 0.6)'
              }}>
                {totalItems}
              </span>
            )}
          </Link>

          {/* User Account / Login */}
          <div ref={userMenuRef} style={{ position: 'relative' }}>
            {isAuthenticated ? (
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '6px 12px',
                  color: 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B0F19', fontWeight: 700, fontSize: '0.8rem' }}>
                  {user?.first_name ? user.first_name[0].toUpperCase() : (user?.email ? user.email[0].toUpperCase() : 'U')}
                </div>
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }} className="hidden-mobile">
                  {user?.first_name || user?.username || 'My Account'}
                </span>
                <ChevronDown size={14} color="var(--text-subtle)" />
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to="/login" className="btn btn-sm btn-secondary">Login</Link>
                <Link to="/register" className="btn btn-sm btn-primary hidden-mobile">Register</Link>
              </div>
            )}

            {/* User Dropdown Menu */}
            {isAuthenticated && userMenuOpen && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '230px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                padding: '8px 0',
                zIndex: 1000
              }}>
                <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>{user?.full_name || user?.username}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{user?.email}</div>
                </div>

                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', color: 'var(--primary)', textDecoration: 'none' }}
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <ShieldCheck size={16} />
                    <span>Admin Dashboard</span>
                  </Link>
                )}

                <Link
                  to="/profile"
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', color: 'var(--text-main)', textDecoration: 'none' }}
                  onClick={() => setUserMenuOpen(false)}
                >
                  <UserIcon size={16} color="var(--text-muted)" />
                  <span>My Profile</span>
                </Link>

                <Link
                  to="/orders"
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', color: 'var(--text-main)', textDecoration: 'none' }}
                  onClick={() => setUserMenuOpen(false)}
                >
                  <Package size={16} color="var(--text-muted)" />
                  <span>Order History</span>
                </Link>

                <div style={{ borderTop: '1px solid var(--border-color)', margin: '4px 0' }} />

                <button
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 16px',
                    fontSize: '0.88rem',
                    color: 'var(--accent-red)',
                    background: 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              display: 'none'
            }}
            className="show-mobile-btn"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Category Navigation Bar (Desktop) */}
      <nav style={{ background: 'rgba(17, 24, 39, 0.7)', borderTop: '1px solid var(--border-color)', overflowX: 'auto' }} className="hidden-mobile">
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '1.8rem', height: '44px', whiteSpace: 'nowrap' }}>
          <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            <Sparkles size={14} /> All Sports
          </Link>
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.slug}`}
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                transition: 'color 0.15s',
                textDecoration: 'none'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              {cat.name}
            </Link>
          ))}
          <Link to="/products?featured=true" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-orange)' }}>
            🔥 Best Deals
          </Link>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          background: 'var(--bg-card)',
          borderTop: '1px solid var(--border-color)',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          {/* Mobile Search */}
          <form onSubmit={handleSearchSubmit}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-subtle)' }} />
              <input
                type="text"
                placeholder="Search sports gear..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 38px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  color: '#fff'
                }}
              />
            </div>
          </form>

          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase' }}>
            Browse Categories
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <Link to="/products" className="btn btn-sm btn-secondary" onClick={() => setMobileMenuOpen(false)}>All Gear</Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="btn btn-sm btn-outline"
                style={{ justifyContent: 'flex-start', fontSize: '0.82rem' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
            {isAuthenticated ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link to="/profile" className="btn btn-sm btn-secondary" onClick={() => setMobileMenuOpen(false)}>My Profile</Link>
                <Link to="/orders" className="btn btn-sm btn-secondary" onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
                <button onClick={handleLogout} className="btn btn-sm btn-danger">Log Out</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to="/login" className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>Login</Link>
                <Link to="/register" className="btn btn-sm btn-primary" style={{ flex: 1 }} onClick={() => setMobileMenuOpen(false)}>Register</Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Style Helpers for Responsive Navbar */}
      <style>{`
        @media (max-width: 860px) {
          .hidden-mobile { display: none !important; }
          .show-mobile-btn { display: block !important; }
        }
      `}</style>
    </header>
  );
}
