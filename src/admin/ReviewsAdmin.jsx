import { useState } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import { Trash2, Star, Send, Loader2 } from '../components/Icons';
import { notify } from '../utils/notify';

export default function ReviewsAdmin() {
  const { db, saveReview, deleteReview } = useStore();
  const reviews = db.reviews || [];
  const [drafts, setDrafts] = useState({});
  const [savingReview, setSavingReview] = useState(null);

  async function removeReview(id) {
    if (!window.confirm('Delete this customer review from the public storefront?')) return;
    const result = await deleteReview(id);
    if (result.ok) {
      notify('Review deleted.', 'success');
    } else {
      notify(result.message || 'Failed to delete review.', 'error');
    }
  }

  async function saveReply(review) {
    const reply = String(drafts[review.id] ?? review.adminReply ?? '').trim();
    if (!reply) return;

    setSavingReview(review.id);
    const result = await saveReview({
      ...review,
      adminReply: reply,
      adminReplyAt: new Date().toISOString(),
    });
    if (result.ok) {
      notify(review.adminReply ? 'Reply updated.' : 'Reply published.', 'success');
    } else {
      notify(result.message || 'Failed to save reply.', 'error');
    }
    setSavingReview(null);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <h1>Customer Reviews</h1>
          <p>
            Reply to verified-purchase reviews. Your responses are visible publicly on the
            storefront.
          </p>
        </div>
        <span className="review-count">{reviews.length} PUBLIC REVIEWS</span>
      </div>
      {reviews.length ? (
        <div className="admin-review-list">
          {reviews.map(review => (
            <article className="admin-review-card" key={review.id}>
              <div className="admin-review-heading">
                <div>
                  <b>{review.productName}</b>
                  <small>
                    {review.customerName} · {review.email}
                  </small>
                  <small>
                    Order {review.orderId} · {new Date(review.createdAt).toLocaleDateString()}
                  </small>
                </div>
                <button
                  className="admin-delete-review"
                  type="button"
                  onClick={() => removeReview(review.id)}
                  aria-label={`Delete review by ${review.customerName}`}
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
              <div className="stars">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <h3>{review.title}</h3>
              <p>{review.body}</p>
              <span className="verified-review-label">✓ VERIFIED PURCHASE</span>
              <div className="admin-reply-editor">
                <label htmlFor={`reply-${review.id}`}>Shoemakers response</label>
                <textarea
                  id={`reply-${review.id}`}
                  rows="3"
                  value={drafts[review.id] ?? review.adminReply ?? ''}
                  onChange={event =>
                    setDrafts(current => ({ ...current, [review.id]: event.target.value }))
                  }
                  placeholder="Write a thoughtful public reply…"
                />
                <button
                  className="btn btn-dark"
                  type="button"
                  onClick={() => saveReply(review)}
                  disabled={savingReview === review.id}
                >
                  {savingReview === review.id && <Loader2 size={14} className="spin" />}
                  {savingReview !== review.id && (
                    <>
                      <Send size={14} />
                      {review.adminReply ? 'Update public reply' : 'Publish reply'}
                    </>
                  )}
                </button>
                {review.adminReply && (
                  <small>Current public reply is visible on the home page.</small>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty-reviews">
          <Star size={26} />
          <h3>No customer reviews yet</h3>
          <p>When customers review delivered orders, their public reviews will appear here.</p>
        </div>
      )}
    </div>
  );
}
