import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import { notify } from '../utils/notify';
import { Loader2 } from '../components/Icons';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { adminLogin } = useStore();
  const nav = useNavigate();
  const [loggingIn, setLoggingIn] = useState(false);

  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <span className="eyebrow">GUL MUHAMMAD · SHOEMAKERS OPERATIONS</span>
        <h1>Admin Portal</h1>
        <p>Sign in to manage the digital flagship.</p>
        <form
          autoComplete="off"
          onSubmit={e => {
            e.preventDefault();
            if (!email || !password) {
              notify('Please enter both email and password.', 'error');
              return;
            }
            setLoggingIn(true);
            adminLogin(email, password).then(result => {
              setLoggingIn(false);
              if (result.ok) {
                nav('/admin');
              } else {
                notify(result.message || 'Invalid administrator credentials.', 'error');
              }
            });
          }}
        >
          <label>
            Email
            <input
              type="email"
              autoComplete="off"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </label>
          <button className="btn btn-dark" type="submit" disabled={loggingIn}>
            {loggingIn && <Loader2 size={16} className="spin" />}
            Enter Admin ↗
          </button>
        </form>
        <small>Use your administrator account details to continue.</small>
      </div>
    </div>
  );
}