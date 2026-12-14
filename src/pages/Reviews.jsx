import { Link } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';

export default function Reviews() {
  const { db } = useStore();
  const reviews = (db.reviews || [])
    .filter(review => review.body && review.rating)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <section className="all-reviews-page wrap">
      <div className="page-heading">
        <p className="eyebrow">VERIFIED BUYERS</p>
        <h1>Customer Reviews</h1>
        <p>Experiences shared by customers after receiving their Gul Muhammad footwear.</p>
      </div>
      {reviews.length ? (
        <div className="all-reviews-grid">
          {reviews.map(review => (
            <article className="all-review-card" key={review.id}>
              <div className="stars" aria-label={`${review.rating} out of 5 stars`}>
                {'★'.repeat(review.rating)}
                {'☆'.repeat(5 - review.rating)}
              </div>
              <h2>{review.title}</h2>
              <blockquote>“{review.body}”</blockquote>
              <b>{review.customerName || 'Verified customer'}</b>
              <small>{review.productName} · VERIFIED PURCHASE</small>
              {review.adminReply && (
                <div className="public-admin-reply">
                  <b>Shoemakers response</b>
                  <p>{review.adminReply}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="reviews-empty-public">
          <div className="stars">★★★★★</div>
          <h3>No reviews just yet.</h3>
          <p>Customer reviews will appear here after delivered orders.</p>
        </div>
      )}
      <p className="reviews-back-link">
        <Link to="/collections/all">Explore the collection ↗</Link>
      </p>
    </section>
  );
}
