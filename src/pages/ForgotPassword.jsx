import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import images from '../data/images';

export default function ForgotPassword() {
  const { db, setDb } = useStore();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [notice, setNotice] = useState({ type: '', text: '' });

  function submit(event) {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const userIndex = (db.users || []).findIndex(
      user =>
        String(user.email || '')
          .trim()
          .toLowerCase() === email,
    );

    if (userIndex < 0) {
      setNotice({ type: 'error', text: 'No account was found with that email address.' });
      return;
    }
    if (form.password.length < 6) {
      setNotice({ type: 'error', text: 'Your new password must contain at least 6 characters.' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setNotice({ type: 'error', text: 'Your passwords do not match.' });
      return;
    }

    const users = db.users.map((user, index) =>
      index === userIndex ? { ...user, password: form.password } : user,
    );
    setDb({ ...db, users });
    setNotice({
      type: 'success',
      text: 'Password updated successfully. You can now sign in with your new password.',
    });
    setForm({ email, password: '', confirmPassword: '' });
  }

  return (
    <div className="auth-wrap">
      <div className="auth-image">
        <img src={images.account} alt="Leather craftsmanship" />
        <div>
          <h2>A more considered way to shop.</h2>
          <p>Reset your account password and return to the pairs you love.</p>
        </div>
      </div>
      <div className="auth-form">
        <span className="eyebrow">ACCOUNT RECOVERY</span>
        <h1>Reset your password</h1>
        <p>Enter the email address saved in your account, then choose a new password.</p>
        {notice.text && (
          <div className={`auth-notice ${notice.type}`} role="status" aria-live="polite">
            {notice.text}
          </div>
        )}
        <form onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={form.confirmPassword}
              onChange={event => setForm({ ...form, confirmPassword: event.target.value })}
              required
            />
          </label>
          <button className="btn btn-dark" type="submit">
            Update password ↗
          </button>
        </form>
        <Link className="auth-forgot-link" to="/account">
          Back to sign in
        </Link>
        <small>Password changes are saved in this browser's LocalStorage demo account.</small>
      </div>
    </div>
  );
}
