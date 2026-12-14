import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import { notify } from '../utils/notify';
import { Loader2 } from '../components/Icons';

const money = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
const PAKISTANI_MOBILE = /^(?:\+92|0092|0)3\d{9}$/;
const PAKISTAN_POSTAL_CODE = /^\d{5}$/;

export default function Checkout() {
  const {
    cart,
    subtotal,
    discountAmount,
    total,
    appliedCoupon,
    session,
    db,
    setCart,
    removeCoupon,
    createOrder,
  } = useStore();
  const [form, setForm] = useState({
    name: session?.name || '',
    email: session?.email || '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'Cash on Delivery',
  });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function change(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);

    if (!cart.length) {
      notify('Your shopping bag is empty.', 'error');
      setSubmitting(false);
      navigate('/bag');
      return;
    }

    const cleanPhone = form.phone.replace(/[\s-]/g, '');
    if (!PAKISTANI_MOBILE.test(cleanPhone)) {
      notify('Enter a valid Pakistani mobile number, e.g. 03XXXXXXXXX or +923XXXXXXXXX.', 'error');
      setSubmitting(false);
      return;
    }
    if (!PAKISTAN_POSTAL_CODE.test(form.postalCode.trim())) {
      notify('Enter a valid 5-digit Pakistan postal code.', 'error');
      setSubmitting(false);
      return;
    }

    const quantitiesByProduct = cart.reduce(
      (totals, item) => ({ ...totals, [item.id]: (totals[item.id] || 0) + Number(item.qty || 1) }),
      {},
    );
    const unavailable = cart.find(item => {
      const live = db.products.find(product => product.id === item.id);
      return !live || quantitiesByProduct[item.id] > Number(live.stock ?? 0);
    });
    if (unavailable) {
      notify(
        `${unavailable.name} is no longer available or does not have enough stock. Please return to your bag.`,
        'error',
      );
      setSubmitting(false);
      return;
    }

    const randomUUID =
      typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 8)}`;
    const orderId = `GM-${randomUUID.replace(/-/g, '').slice(-12).toUpperCase()}`;
    const order = {
      id: orderId,
      ...form,
      phone: cleanPhone,
      country: 'Pakistan',
      items: cart,
      subtotal,
      discount: discountAmount,
      coupon: appliedCoupon?.code || null,
      total,
      status: 'Pending',
      paymentStatus:
        form.paymentMethod === 'Cash on Delivery' ? 'Due on delivery' : 'Awaiting payment',
      stockDeducted: true,
      stockRestored: false,
      date: new Date().toISOString(),
      userEmail: session?.email || null,
    };

    const result = await createOrder(order);
    if (result.ok) {
      setCart([]);
      removeCoupon();
      notify('Order placed successfully.', 'success');
      navigate(`/order-confirmation/${orderId}`);
    } else {
      notify(result.message || 'Failed to place order.', 'error');
      setSubmitting(false);
    }
  }

  if (!cart.length) {
    return (
      <div className="wrap checkout-page">
        <div className="empty-state">
          <h2>Your bag is empty.</h2>
          <p>Add a pair before heading to checkout.</p>
          <Link className="btn btn-dark" to="/collections/all">
            Explore the collection ↗
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap checkout-page">
      <div className="page-heading">
        <p className="eyebrow">A CONSIDERED LAST STEP</p>
        <h1>Checkout</h1>
        <p>
          Delivery is available within Pakistan only. Share your mobile number and complete delivery
          address.
        </p>
      </div>
      <div className="checkout-grid">
        <form onSubmit={submit}>
          <h2>Pakistan delivery details</h2>
          <label>
            Full name
            <input
              name="name"
              type="text"
              autoComplete="name"
              minLength={2}
              value={form.name}
              onChange={change}
              required
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={change}
              required
            />
          </label>
          <label>
            Mobile number
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={change}
              placeholder="03XXXXXXXXX"
              pattern="(?:\+92|0092|0)3[0-9]{9}"
              title="Use a Pakistani mobile number, e.g. 03XXXXXXXXX or +923XXXXXXXXX"
              required
            />
            <small>Pakistani mobile numbers only</small>
          </label>
          <label>
            Street address
            <input
              name="address"
              type="text"
              autoComplete="street-address"
              value={form.address}
              onChange={change}
              required
              placeholder="House, street, area"
            />
          </label>
          <label>
            City
            <input
              name="city"
              type="text"
              autoComplete="address-level2"
              value={form.city}
              onChange={change}
              required
              placeholder="e.g. Faisalabad"
            />
          </label>
          <label>
            Postal code
            <input
              name="postalCode"
              type="text"
              inputMode="numeric"
              autoComplete="postal-code"
              value={form.postalCode}
              onChange={change}
              maxLength={5}
              minLength={5}
              pattern="[0-9]{5}"
              title="Enter a 5-digit Pakistan postal code"
              required
              placeholder="e.g. 38000"
            />
          </label>
          <label className="payment-method-field">
            Payment method
            <select name="paymentMethod" value={form.paymentMethod} onChange={change}>
              <option>Cash on Delivery</option>
              <option>Advance Payment</option>
            </select>
            <small>Payment is confirmed separately by the store.</small>
          </label>
          <div className="checkout-country-note">
            <b>Delivery country: Pakistan</b>
            <span>International delivery is not available in this demo.</span>
          </div>
          <button className="btn btn-dark" type="submit" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            {submitting ? 'Placing Order…' : 'Place Order ↗'}
          </button>
          <small>Your order and delivery details will be saved for the store team.</small>
        </form>
        <aside className="order-summary">
          <h3>Your order</h3>
          {cart.map(item => (
            <div key={`${item.id}-${item.size}`}>
              <span>
                {item.name} × {item.qty}
              </span>
              <b>{money(item.price * item.qty)}</b>
            </div>
          ))}
          <hr />
          <div>
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          {appliedCoupon && (
            <div className="discount-line">
              <span>{appliedCoupon.code} discount</span>
              <b>−{money(discountAmount)}</b>
            </div>
          )}
          <div className="summary-total">
            <span>Total</span>
            <b>{money(total)}</b>
          </div>
        </aside>
      </div>
    </div>
  );
}