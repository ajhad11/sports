import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '2.5rem' }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn btn-secondary btn-sm"
        style={{ padding: '8px 12px' }}
      >
        <ChevronLeft size={16} />
        <span>Prev</span>
      </button>

      {pages.map((p, idx) => (
        <button
          key={idx}
          onClick={() => typeof p === 'number' && onPageChange(p)}
          disabled={p === '...'}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-sm)',
            border: p === currentPage ? '1px solid var(--primary)' : '1px solid var(--border-color)',
            background: p === currentPage ? 'var(--primary)' : 'var(--bg-surface)',
            color: p === currentPage ? 'var(--text-inverse)' : 'var(--text-main)',
            fontWeight: 700,
            cursor: p === '...' ? 'default' : 'pointer',
            fontSize: '0.9rem',
          }}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn btn-secondary btn-sm"
        style={{ padding: '8px 12px' }}
      >
        <span>Next</span>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
