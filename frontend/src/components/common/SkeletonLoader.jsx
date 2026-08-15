import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="card" style={{ padding: '1rem', height: '380px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="skeleton" style={{ width: '100%', height: '200px', borderRadius: 'var(--radius-md)' }} />
      <div className="skeleton" style={{ width: '40%', height: '14px' }} />
      <div className="skeleton" style={{ width: '85%', height: '20px' }} />
      <div className="skeleton" style={{ width: '30%', height: '14px' }} />
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton" style={{ width: '50px', height: '24px' }} />
        <div className="skeleton" style={{ width: '70px', height: '34px', borderRadius: 'var(--radius-md)' }} />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, idx) => (
        <td key={idx} style={{ padding: '1rem' }}>
          <div className="skeleton" style={{ width: '80%', height: '18px' }} />
        </td>
      ))}
    </tr>
  );
}
