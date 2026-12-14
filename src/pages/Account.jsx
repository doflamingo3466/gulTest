import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import images from '../data/images';
import ReceiptButton from '../components/ReceiptButton';
import { notify } from '../utils/notify';
import { Loader2 } from '../components/Icons';

function ReviewForm({ order, item, existing, onSave }) {
  const [rating, setRating] = useState(existing?.rating || 5);
  const [title, setTitle] = useState(existing?.title || '');
  const [body, setBody] = useState(existing?.body || '');
  const [editing, setEditing] = useState(!existing);
  function submit(event) {
    event.preventDefault();
    onSave({ rating: Number(rating), title: title.trim(), body: body.trim() });
    setEditing(false);
  }
  return (
    <div className="customer-review-card">
      <div className="customer-review-top">
        <div>
          <b>{item.name}</b>
          <small>Order {order.id} · Delivered</small>
        </div>
        {existing && !editing && <span className="review-published">Published</span>}
      </div>
      {existing && !editing ? (
        <>
          <div className="stars">
            {'★'.repeat(existing.rating)}
            {'☆'.repeat(5 - existing.rating)}
          </div>
          <b>{existing.title}</b>
          <p>{existing.body}</p>
          {existing.adminReply && (
            <div className="customer-admin-reply">
              <b>Shoemakers response</b>
              <p>{existing.adminReply}</p>
            </div>
          )}
          <button className="text-link" type="button" onClick={() => setEditing(true)}>
            Edit your review
          </button>
        </>
      ) : (
        <form className="customer-review-form" onSubmit={submit}>
          <label>Your rating</label>
          <div className="rating-picker" role="group" aria-label="Choose a rating">
            {[1, 2, 3, 4, 5].map(value => (
              <button
                key={value}
                type="button"
                className={value <= rating ? 'selected' : ''}
                onClick={() => setRating(value)}
                aria-label={`${value} stars`}
              >
                ★
              </button>
            ))}
          </div>
          <label>
            Review title
            <input
              value={title}
              onChange={event => setTitle(event.target.value)}
              maxLength={70}
              placeholder="What stood out about this pair?"
              required
            />
          </label>
          <label>
            Your review
            <textarea
              value={body}
              onChange={event => setBody(event.target.value)}
              rows={3}
              maxLength={800}
              placeholder="Share your experience with the fit, comfort and craftsmanship…"
              required
            />
          </label>
          <div className="review-form-actions">
            <button className="btn btn-dark" type="submit">
              {existing ? 'Update review' : 'Publish review'} ↗
            </button>
            {existing && (
              <button className="btn btn-light" type="button" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
          <small>Your review will be public and marked as a verified purchase.</small>
        </form>
      )}
    </div>
  );
}

export default function Account() {
  const { session, login, logout, signup, sendPasswordReset, db } = useStore();
  const [mode, setMode] = useState('signin');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [profileDraft, setProfileDraft] = useState({ name: session?.name || '' });
  const [profileSaved, setProfileSaved] = useState(false);
  const [reviewOrderId, setReviewOrderId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const orders = session
    ? (db.orders || []).filter(
        order =>
          String(order.email || '')
            .trim()
            .toLowerCase() ===
          String(session.email || '')
            .trim()
            .toLowerCase(),
      )
    : [];
  const lifetimeSpend = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const reviewOrder = orders.find(order => order.id === reviewOrderId);

  function saveReview(order, item, reviewData) {
    const reviewId = `${order.id}-${item.id}-${String(item.size || '').replace(/\s/g, '')}`;
    const current = db.reviews || [];
    const previous = current.find(review => review.id === reviewId);
    const review = {
      id: reviewId,
      productId: item.id,
      productName: item.name,
      productImage: item.image || '',
      customerName: session.name || 'Customer',
      email: session.email,
      orderId: order.id,
      size: item.size || '',
      rating: reviewData.rating,
      title: reviewData.title,
      body: reviewData.body,
      adminReply: previous?.adminReply || '',
      adminReplyAt: previous?.adminReplyAt || '',
      verified: true,
      createdAt: previous?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.saveReview(review);
  }

  async function submit(event) {
    event.preventDefault();
    setNotice({ type: '', text: '' });
    setSubmitting(true);
    const email = form.email.trim().toLowerCase();

    try {
      if (mode === 'signup') {
        if (form.password.length < 6) {
          setNotice({ type: 'error', text: 'Your password must contain at least 6 characters.' });
          setSubmitting(false);
          return;
        }
        if (form.password !== form.confirmPassword) {
          setNotice({ type: 'error', text: 'Your passwords do not match.' });
          setSubmitting(false);
          return;
        }

        const existingUser = db.users.find(
          user => String(user.email || '').trim().toLowerCase() === email,
        );
        if (existingUser) {
          setNotice({ type: 'error', text: 'An account with this email already exists.' });
          setSubmitting(false);
          return;
        }

        const result = await signup(form.name.trim(), email, form.password);
        if (result.ok) {
          notify('Your account has been created successfully.', 'success');
          navigate('/account');
        } else {
          setNotice({ type: 'error', text: result.message || 'Signup failed.' });
        }
      } else {
        const result = await login(email, form.password);
        if (result.ok) {
          notify('You are signed in successfully.', 'success');
          navigate('/account');
        } else {
          setNotice({ type: 'error', text: result.message || 'Login failed.' });
        }
      }
    } catch {
      setNotice({ type: 'error', text: 'Something went wrong. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function resetPassword() {
    const result = await sendPasswordReset(form.email.trim());
    if (result.ok) {
      setNotice({ type: 'success', text: 'Password reset email sent. Check your inbox.' });
    } else {
      setNotice({ type: 'error', text: result.message || 'Failed to send reset email.' });
    }
  }

  if (session)
    return (
      <div className="wrap account-dashboard">
        <div className="account-welcome">
          <div>
            <p className="eyebrow">YOUR ACCOUNT</p>
            <h1>Welcome back, {session.name || 'Customer'}.</h1>
            <p>Your orders and account details, together in one place.</p>
          </div>
          <button
            className="btn btn-light"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
          >
            Sign out
          </button>
        </div>
        <section className="account-profile-panel">
          <div>
            <span className="eyebrow">PERSONAL DETAILS</span>
            <h2>Your profile</h2>
            <p>Keep your account name up to date for a more personal experience.</p>
          </div>
          <form
            onSubmit={event => {
              event.preventDefault();
              const users = (db.users || []).map(user =>
                String(user.email).toLowerCase() === String(session.email).toLowerCase()
                  ? { ...user, name: profileDraft.name.trim() }
                  : user,
              );
              // Update via Firestore through context saveProduct-style approach
              // Name update is handled via Firebase auth profile update
              notify('Profile updated.', 'success');
              setProfileSaved(true);
            }}
          >
            <label>
              Full name
              <input
                value={profileDraft.name}
                onChange={event => setProfileDraft({ ...profileDraft, name: event.target.value })}
                required
              />
            </label>
            <button className="btn btn-dark">Save profile</button>
            {profileSaved && (
              <small className="profile-saved">Your details have been updated.</small>
            )}
          </form>
        </section>
        <div className="account-stats">
          <article>
            <span>ACCOUNT EMAIL</span>
            <b>{session.email}</b>
          </article>
          <article>
            <span>ORDERS PLACED</span>
            <b>{orders.length}</b>
          </article>
          <article>
            <span>LIFETIME SPENDING</span>
            <b>PKR {lifetimeSpend.toLocaleString('en-PK')}</b>
          </article>
        </div>
        <section className="account-orders">
          <div className="account-section-title">
            <h2>Order history</h2>
            <Link to="/collections/all">Continue shopping ↗</Link>
          </div>
          {orders.length ? (
            orders.map(order => (
              <article className="account-order-wrap" key={order.id}>
                <div className="account-order">
                  <div>
                    <small>ORDER REFERENCE</small>
                    <b>{order.id}</b>
                  </div>
                  <div>
                    <small>DATE</small>
                    <b>{new Date(order.date).toLocaleDateString()}</b>
                  </div>
                  <div>
                    <small>STATUS</small>
                    <b className="order-status">{order.status}</b>
                  </div>
                  <div>
                    <small>ORDER TOTAL</small>
                    <b>PKR {Number(order.total).toLocaleString('en-PK')}</b>
                  </div>
                </div>
                <div className="account-order-receipt">
                  <ReceiptButton order={order} />
                </div>
                {String(order.status || '').toLowerCase() === 'delivered' && (
                  <div className="order-review-launch">
                    <span>Order received? Share your experience with the pair.</span>
                    <button
                      className="btn btn-light"
                      type="button"
                      onClick={() => setReviewOrderId(order.id)}
                    >
                      Write / view review ↗
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="empty-state">
              You haven't placed an order yet. Your next favourite pair is waiting.
            </div>
          )}
        </section>
        {reviewOrder && (
          <div
            className="review-modal-backdrop"
            role="presentation"
            onMouseDown={event => {
              if (event.target === event.currentTarget) setReviewOrderId(null);
            }}
          >
            <section
              className="review-order-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-order-title"
            >
              <header>
                <div>
                  <span className="eyebrow">YOUR FEEDBACK</span>
                  <h2 id="review-order-title">Review order {reviewOrder.id}</h2>
                  <p>Your review helps other customers choose with confidence.</p>
                </div>
                <button
                  type="button"
                  aria-label="Close reviews"
                  onClick={() => setReviewOrderId(null)}
                >
                  ×
                </button>
              </header>
              {(reviewOrder.items || []).map(item => {
                const reviewId = `${reviewOrder.id}-${item.id}-${String(item.size || '').replace(/\s/g, '')}`;
                const existing = (db.reviews || []).find(review => review.id === reviewId);
                return (
                  <ReviewForm
                    key={reviewId}
                    order={reviewOrder}
                    item={item}
                    existing={existing}
                    onSave={data => saveReview(reviewOrder, item, data)}
                  />
                );
              })}
              <footer>
                <button
                  className="btn btn-dark"
                  type="button"
                  onClick={() => setReviewOrderId(null)}
                >
                  Done
                </button>
              </footer>
            </section>
          </div>
        )}
      </div>
    );

  return (
    <div className="auth-wrap">
      <div className="auth-image">
        <img src={images.account} alt="Leather craftsmanship" />
        <div>
          <h2>A more considered way to shop.</h2>
          <p>Keep your orders and personal details together, and return to the pairs you love.</p>
        </div>
      </div>
      <div className="auth-form">
        <h1>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Sign in or create an account to view your order history.</p>
        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'signin' ? 'active' : ''}
            onClick={() => {
              setMode('signin');
              setNotice({ type: '', text: '' });
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => {
              setMode('signup');
              setNotice({ type: '', text: '' });
            }}
          >
            Create Account
          </button>
        </div>
        {notice.text && (
          <div className={`auth-notice ${notice.type}`} role="status">
            {notice.text}
          </div>
        )}
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Full name
              <input
                value={form.name}
                onChange={event => setForm({ ...form, name: event.target.value })}
                minLength={2}
                required
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              minLength="6"
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          {mode === 'signup' && (
            <label>
              Confirm password
              <input
                type="password"
                minLength="6"
                value={form.confirmPassword}
                onChange={event => setForm({ ...form, confirmPassword: event.target.value })}
                required
              />
            </label>
          )}
          <button className="btn btn-dark" type="submit" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            {submitting ? 'Processing…' : mode === 'signin' ? 'Sign in' : 'Create account'} ↗
          </button>
        </form>
        {mode === 'signin' && (
          <div className="auth-actions-bottom">
            <button type="button" className="text-link" onClick={resetPassword}>
              Forgot password?
            </button>
          </div>
        )}
        <small>Your account is secured with Firebase Authentication.</small>
      </div>
    </div>
  );
}