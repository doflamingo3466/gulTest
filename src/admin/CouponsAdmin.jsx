import { useState } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import { notify } from '../utils/notify';
import { Loader2 } from '../components/Icons';

export default function CouponsAdmin() {
  const { db, saveCoupon, deleteCoupon } = useStore();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(15);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingCode, setDeletingCode] = useState(null);

  async function addCoupon(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      setSaving(false);
      return;
    }
    if (db.coupons.some(coupon => coupon.code.toUpperCase() === normalizedCode)) {
      setError('A coupon with this code already exists.');
      setSaving(false);
      return;
    }

    const result = await saveCoupon({ code: normalizedCode, discount: Number(discount), active: true });
    if (result.ok) {
      setCode('');
      setDiscount(15);
      notify('Coupon created successfully.', 'success');
    } else {
      setError(result.message || 'Failed to create coupon.');
    }
    setSaving(false);
  }

  async function toggleCoupon(codeToToggle) {
    const coupon = db.coupons.find(c => c.code === codeToToggle);
    if (!coupon) return;

    const result = await saveCoupon({ ...coupon, active: !coupon.active });
    if (!result.ok) {
      notify(result.message || 'Failed to update coupon.', 'error');
    } else {
      notify(coupon.active ? 'Coupon paused.' : 'Coupon activated.', 'success');
    }
  }

  async function deleteCouponHandler(codeToDelete) {
    if (!confirm('Delete this coupon?')) return;

    setDeletingCode(codeToDelete);
    const result = await deleteCoupon(codeToDelete);
    if (result.ok) {
      notify('Coupon removed.', 'success');
    } else {
      notify(result.message || 'Failed to remove coupon.', 'error');
    }
    setDeletingCode(null);
  }

  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <h1>Coupons & Promotions</h1>
          <p>Manage discount codes and the announcement ribbon shown in the storefront.</p>
        </div>
      </div>

      <section className="admin-form">
        <h2>Store announcement ribbon</h2>
        <label className="check-line">
          <input
            type="checkbox"
            checked={Boolean(db.siteContent?.ribbon?.active ?? db.ribbon?.active)}
            onChange={async event => {
              const result = await fetch('/api/site-content', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ribbon: { active: event.target.checked } }),
              });
              if (!result.ok) notify('Failed to update ribbon.', 'error');
            }}
          />
          Display promotional ribbon on storefront
        </label>
        <div className="admin-form-grid">
          <label className="span-2">
            Ribbon message
            <input
              value={db.siteContent?.ribbon?.text || db.ribbon?.text || ''}
              onChange={async event => {
                const result = await fetch('/api/site-content', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ribbon: { text: event.target.value } }),
                });
                if (!result.ok) notify('Failed to update ribbon.', 'error');
              }}
            />
          </label>
          <label>
            Ribbon coupon code
            <input
              value={db.siteContent?.ribbon?.code || db.ribbon?.code || ''}
              onChange={async event => {
                const result = await fetch('/api/site-content', {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ribbon: { code: event.target.value.toUpperCase() } }),
                });
                if (!result.ok) notify('Failed to update ribbon.', 'error');
              }}
            />
          </label>
        </div>
      </section>

      <section className="admin-form">
        <h2>Create discount coupon</h2>
        <p className="form-hint">
          Customers can enter this code in their shopping bag. The discount is calculated before
          checkout.
        </p>
        <form className="coupon-create" onSubmit={addCoupon}>
          <label>
            Coupon code
            <input
              value={code}
              onChange={event => setCode(event.target.value)}
              placeholder="WELCOME15"
              required
            />
          </label>
          <label>
            Discount percentage
            <input
              type="number"
              min="1"
              max="90"
              value={discount}
              onChange={event => setDiscount(event.target.value)}
              required
            />
          </label>
          <button className="btn btn-dark" type="submit" disabled={saving}>
            {saving && <Loader2 size={16} className="spin" />}
            Create coupon ↗
          </button>
        </form>
        {error && <p className="coupon-error">{error}</p>}
      </section>

      <section className="admin-panel table-panel">
        <div className="panel-heading">
          <h2>Discount codes</h2>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>CODE</th>
                <th>DISCOUNT</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {db.coupons.map(coupon => (
                <tr key={coupon.code}>
                  <td>
                    <b>{coupon.code}</b>
                  </td>
                  <td>{coupon.discount}%</td>
                  <td>{coupon.active ? 'Active' : 'Paused'}</td>
                  <td>
                    <button
                      className="table-action"
                      onClick={() => toggleCoupon(coupon.code)}
                    >
                      {coupon.active ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      className="table-action danger"
                      onClick={() => deleteCouponHandler(coupon.code)}
                      disabled={deletingCode === coupon.code}
                    >
                      {deletingCode === coupon.code && <Loader2 size={14} className="spin" />}
                      {deletingCode !== coupon.code && 'Remove'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}