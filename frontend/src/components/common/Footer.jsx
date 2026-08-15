import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Mail, Send, ShieldCheck, Truck, RefreshCw, Award } from 'lucide-react';
import { FaTwitter, FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer style={{ background: '#080C14', borderTop: '1px solid var(--border-color)', marginTop: '4rem', color: 'var(--text-muted)' }}>
      {/* Brand Value Props Banner */}
      <div style={{ borderBottom: '1px solid var(--border-color)', padding: '2.5rem 0', background: 'rgba(17, 24, 39, 0.4)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0,240,255,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Truck size={24} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Fast Global Delivery</div>
              <div style={{ fontSize: '0.82rem' }}>Free express shipping on orders over $50</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>100% Authentic Gear</div>
              <div style={{ fontSize: '0.82rem' }}>Direct manufacturer warranty & verify</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,90,31,0.1)', color: 'var(--accent-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RefreshCw size={24} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>30-Day Easy Returns</div>
              <div style={{ fontSize: '0.82rem' }}>Hassle-free sizing exchanges</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={24} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>Pro Athlete Approved</div>
              <div style={{ fontSize: '0.82rem' }}>Tested for elite competitive play</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container" style={{ padding: '4rem 1.5rem 3rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem' }}>
          {/* Column 1: Brand & Bio */}
          <div style={{ gridColumn: 'span 1' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', marginBottom: '1.2rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'linear-gradient(135deg, #00F0FF, #0284C7)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B0F19' }}>
                <Flame size={20} />
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800, color: '#FFF' }}>
                SPORTS<span style={{ color: 'var(--primary)' }}>GEAR</span>
              </span>
            </Link>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Your ultimate pro destination for elite sports equipment, athletic footwear, and performance apparel. Gear Up. Play Better. Perform Your Best.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <a href="#" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'background 0.2s' }}>
                <FaTwitter size={16} />
              </a>
              <a href="#" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'background 0.2s' }}>
                <FaInstagram size={16} />
              </a>
              <a href="#" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'background 0.2s' }}>
                <FaFacebook size={16} />
              </a>
              <a href="#" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', transition: 'background 0.2s' }}>
                <FaYoutube size={16} />
              </a>
            </div>
          </div>

          {/* Column 2: Popular Sports */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Sports Categories
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
              <li><Link to="/products?category=football" style={{ transition: 'color 0.15s' }}>Football & Cleats</Link></li>
              <li><Link to="/products?category=cricket" style={{ transition: 'color 0.15s' }}>Cricket Willow Bats & Gear</Link></li>
              <li><Link to="/products?category=basketball" style={{ transition: 'color 0.15s' }}>Basketball Shoes & Balls</Link></li>
              <li><Link to="/products?category=tennis" style={{ transition: 'color 0.15s' }}>Tennis Racquets & Strings</Link></li>
              <li><Link to="/products?category=badminton" style={{ transition: 'color 0.15s' }}>Badminton Equipment</Link></li>
              <li><Link to="/products?category=running" style={{ transition: 'color 0.15s' }}>Running Footwear</Link></li>
              <li><Link to="/products?category=gym-fitness" style={{ transition: 'color 0.15s' }}>Gym & Strength Training</Link></li>
            </ul>
          </div>

          {/* Column 3: Customer Care */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Customer Support
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.88rem' }}>
              <li><Link to="/orders">Track Your Order</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/wishlist">Saved Wishlist</Link></li>
              <li><Link to="/profile">My Account & Addresses</Link></li>
              <li><a href="#returns">Shipping Rates & Policies</a></li>
              <li><a href="#guarantee">Size Measurement Chart</a></li>
              <li><a href="#help">24/7 Athlete Help Center</a></li>
            </ul>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Join the Pro Squad
            </h4>
            <p style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
              Subscribe to get exclusive early access to drop alerts, athlete tips, and a $20 discount code on your next order.
            </p>

            {subscribed ? (
              <div style={{ padding: '10px 14px', background: 'rgba(16,185,129,0.15)', border: '1px solid var(--accent-green)', borderRadius: 'var(--radius-md)', color: 'var(--accent-green)', fontSize: '0.85rem', fontWeight: 600 }}>
                🎉 You're on the list! Check your inbox for your 20% discount.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-subtle)' }} />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px 10px 38px',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      color: '#fff',
                      fontSize: '0.88rem'
                    }}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                  <span>Subscribe Now</span>
                  <Send size={14} />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom copyright & payment icons */}
        <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '3.5rem', paddingTop: '1.5rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', fontSize: '0.8rem' }}>
          <div>
            &copy; {new Date().getFullYear()} SportsGear Pro Inc. All rights reserved. Built with React & Django REST Framework.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-subtle)' }}>Secure Payments:</span>
            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>STRIPE</span>
            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>RAZORPAY</span>
            <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>CASH ON DELIVERY</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
