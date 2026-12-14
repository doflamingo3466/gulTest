import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import Button from '../components/Button';
export default function Bag() {
  const {
    cart,
    subtotal,
    discountAmount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    updateQty,
    removeFromCart,
  } = useStore();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [valid, setValid] = useState(false);
  const navigate = useNavigate();
  function submitCoupon(event) {
    event.preventDefault();
    const result = applyCoupon(code);
    setMessage(result.message);
    setValid(result.ok);
    if (result.ok) setCode('');
  }
  return (
    <div className="wrap bag-page">
      <div className="page-heading">
        <p className="eyebrow">YOUR SELECTION</p>
        <h1>The Shopping Bag</h1>
        <p>Review your pairs, apply an offer and continue when you're ready.</p>
      </div>
      {!cart.length ? (
        <div className="empty-state">
          Your bag is currently empty.
          <p>
            <Link to="/collections/all">Discover the collection →</Link>
          </p>
        </div>
      ) : (
        <div className="bag-layout">
          <div>
            {cart.map(product => (
              <article className="bag-item" key={`${product.id}-${product.size}`}>
                <img src={product.image} alt={product.name} />
                <div>
                  <small>
                    {product.id} · {product.department}
                  </small>
                  <h3>{product.name}</h3>
                  <p>
                    {product.color} · {product.size}
                  </p>
                  <button
                    className="remove"
                    onClick={() => removeFromCart(product.id, product.size)}
                  >
                    Remove
                  </button>
                </div>
                <div className="bag-item-end">
                  <b>PKR {(product.price * product.qty).toLocaleString('en-PK')}</b>
                  <div className="qty">
                    <button onClick={() => updateQty(product.id, product.size, product.qty - 1)}>
                      −
                    </button>
                    <span>{product.qty}</span>
                    <button onClick={() => updateQty(product.id, product.size, product.qty + 1)}>
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <aside className="order-summary">
            <h3>Order Summary</h3>
            <div>
              <span>Subtotal</span>
              <b>PKR {subtotal.toLocaleString('en-PK')}</b>
            </div>
            <form className="coupon-entry" onSubmit={submitCoupon}>
              <label htmlFor="bag-coupon">Discount code</label>
              <div>
                <input
                  id="bag-coupon"
                  value={code}
                  onChange={event => setCode(event.target.value)}
                  placeholder="Enter coupon code"
                />
                <button type="submit">Apply</button>
              </div>
              {message && (
                <small className={valid ? 'coupon-success' : 'coupon-error'}>{message}</small>
              )}
            </form>
            {appliedCoupon && (
              <div className="applied-coupon">
                <span>
                  {appliedCoupon.code} ({appliedCoupon.discount}% off)
                </span>
                <button
                  onClick={() => {
                    removeCoupon();
                    setMessage('Coupon removed.');
                    setValid(false);
                  }}
                >
                  Remove
                </button>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="discount-line">
                <span>Discount</span>
                <b>−PKR {discountAmount.toLocaleString('en-PK')}</b>
              </div>
            )}
            <div>
              <span>Shipping</span>
              <b>{total > 42000 ? 'Complimentary' : 'Calculated at checkout'}</b>
            </div>
            <hr />
            <div className="summary-total">
              <span>Total</span>
              <b>PKR {total.toLocaleString('en-PK')}</b>
            </div>
            <Button onClick={() => navigate('/checkout')} arrow>
              Continue to Checkout
            </Button>
            <p>Taxes and shipping calculated at checkout.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
