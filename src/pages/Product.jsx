import { notify } from '../utils/notify';
import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../context/FirebaseStoreContext';
import Button from '../components/Button';
import { Check, Heart, Truck, RefreshCw, ShieldCheck } from '../components/Icons';
export default function Product() {
  const { id } = useParams();
  const { db, addToCart } = useStore();
  const p = db.products.find(x => x.id === id);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const sale = p?.onSale && Number(p.salePrice) > 0 && Number(p.salePrice) < Number(p.price);
  const currentPrice = sale ? Number(p.salePrice) : Number(p?.price || 0);
  const stock = Math.max(0, Number(p?.stock ?? 10));
  if (!p) return <div className="empty-state">Pair not found.</div>;
  return (
    <div className="product-detail wrap">
      <div className="detail-image">
        <img src={p.image} />
        <span>{p.tag || 'THE SHOEMAKERS EDIT'}</span>
      </div>
      <div className="detail-copy">
        <div className="crumb">
          HOME / {p.department.toUpperCase()} / {p.category.toUpperCase()}
        </div>
        <small className="sku">
          {p.id} · {p.category}
        </small>
        <h1>{p.name}</h1>
        <p className="detail-color">{p.color}</p>
        <div className="detail-price">
          PKR {currentPrice.toLocaleString('en-PK')}{' '}
          {sale && <del>PKR {Number(p.price).toLocaleString('en-PK')}</del>}{' '}
          {sale && <span className="sale-inline">SALE</span>}
        </div>
        <p className="detail-description">{p.description}</p>
        <div className="detail-spec">
          <span>UPPER</span>
          <b>{p.material}</b>
          <span>CONSTRUCTION</span>
          <b>{p.construction}</b>
        </div>
        <div className="size-head">
          <b>Select your size</b>
          <a href="/size-guide">Size guide ↗</a>
        </div>
        <div className="size-grid">
          {p.sizes.map(s => (
            <button className={size === s ? 'selected' : ''} key={s} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
        </div>
        <p
          className={`stock-availability ${stock <= 0 ? 'out-of-stock' : stock <= 5 ? 'stock-running-low' : ''}`}
        >
          {stock <= 0
            ? 'Currently out of stock'
            : stock <= 5
              ? `Only ${stock} pairs available`
              : 'In stock · Ready to order'}
        </p>
        <div className="add-row">
          <div className="qty">
            <button disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}>
              −
            </button>
            <span>{qty}</span>
            <button disabled={qty >= stock} onClick={() => setQty(Math.min(stock, qty + 1))}>
              +
            </button>
          </div>
          <button
            disabled={stock <= 0}
            className="btn btn-dark add-btn"
            onClick={() => {
              if (!size) {
                notify('Please select a size first.', 'error');
                return;
              }
              if (qty > stock) {
                notify(`Only ${stock} pairs are currently available.`, 'error');
                return;
              }
              for (let i = 0; i < qty; i++) addToCart({ ...p, price: currentPrice }, size);
              setAdded(true);
            }}
          >
            {stock <= 0
              ? 'Out of Stock'
              : added
                ? 'Added to Bag ✓'
                : 'Add to Bag · PKR ' + (currentPrice * qty).toLocaleString('en-PK')}
          </button>
        </div>
        <div className="service-list">
          <div>
            <Truck /> Complimentary shipping on eligible orders
          </div>
          <div>
            <RefreshCw /> 30-day home trial & easy exchanges
          </div>
          <div>
            <ShieldCheck /> Crafted for a lifetime of wear
          </div>
        </div>
        <div className="product-note">
          <b>THE SHOEMAKERS PROMISE</b>
          <p>
            Every pair is inspected and finished by hand before it leaves our workshop. Natural
            leather will develop its own character with wear.
          </p>
        </div>
      </div>
    </div>
  );
}
