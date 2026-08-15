import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { addToast } from '../../redux/slices/uiSlice';
import { useDispatch } from 'react-redux';
import StarRating from '../../components/common/StarRating';
import { MessageSquare, CheckCircle2, EyeOff, Trash2, Star, User } from 'lucide-react';

export default function AdminReviews() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const loadReviews = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await adminApi.getReviews(params);
      setReviews(res.data?.results || res.data || []);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [statusFilter]);

  const handleToggleApproval = async (id) => {
    try {
      const res = await adminApi.toggleReviewApproval(id);
      dispatch(addToast({ type: 'success', message: res.data.message }));
      loadReviews();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to update review status.' }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await adminApi.deleteReview(id);
      dispatch(addToast({ type: 'info', message: 'Review deleted.' }));
      loadReviews();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: 'Failed to delete review.' }));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>Customer Review Moderation</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Moderate product feedback, approve authentic athlete reviews, and filter inappropriate content
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="form-select"
          style={{ width: '180px' }}
        >
          <option value="">All Reviews</option>
          <option value="approved">Approved Only</option>
          <option value="pending">Pending / Hidden</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--primary)' }}>
            Loading athlete reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-subtle)' }}>
            No reviews matching filter criteria.
          </div>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                padding: '1.5rem',
                borderLeft: r.is_approved ? '4px solid var(--accent-green)' : '4px solid var(--accent-orange)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 800, color: '#fff', fontSize: '1rem' }}>{r.user_name}</span>
                    <StarRating rating={r.rating} size={14} />
                    <span className={`badge ${r.is_approved ? 'badge-success' : 'badge-trending'}`} style={{ fontSize: '0.65rem' }}>
                      {r.is_approved ? 'Approved & Visible' : 'Hidden'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginTop: '2px' }}>
                    Submitted on {new Date(r.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleToggleApproval(r.id)}
                    className={`btn btn-sm ${r.is_approved ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                  >
                    {r.is_approved ? 'Hide Review' : 'Approve Review'}
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="btn btn-danger btn-sm"
                    style={{ padding: '4px 8px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {r.title && (
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem', marginBottom: '0.35rem' }}>
                  "{r.title}"
                </div>
              )}
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                {r.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
