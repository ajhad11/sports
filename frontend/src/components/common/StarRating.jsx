import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

export default function StarRating({ rating = 0, reviewCount = null, size = 16, interactive = false, onChange = null }) {
  const numRating = parseFloat(rating) || 0;
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (interactive) {
      stars.push(
        <FaStar
          key={i}
          size={size}
          style={{
            cursor: 'pointer',
            color: i <= numRating ? '#F59E0B' : '#334155',
            transition: 'transform 0.15s ease',
          }}
          onClick={() => onChange && onChange(i)}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.2)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        />
      );
    } else {
      if (numRating >= i) {
        stars.push(<FaStar key={i} size={size} color="#F59E0B" />);
      } else if (numRating >= i - 0.5) {
        stars.push(<FaStarHalfAlt key={i} size={size} color="#F59E0B" />);
      } else {
        stars.push(<FaRegStar key={i} size={size} color="#475569" />);
      }
    }
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
      <div style={{ display: 'flex', gap: '2px' }}>{stars}</div>
      {numRating > 0 && !interactive && (
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '4px' }}>
          {numRating.toFixed(1)}
        </span>
      )}
      {reviewCount !== null && (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginLeft: '2px' }}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
