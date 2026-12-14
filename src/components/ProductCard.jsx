import { Heart, ArrowUpRight } from './Icons';
export default function ProductCard({ product, onOpen }) {
  const sale =
    product.onSale &&
    Number(product.salePrice) > 0 &&
    Number(product.salePrice) < Number(product.price);
  const currentPrice = sale ? Number(product.salePrice) : Number(product.price);
  return (
    <article className="product-card">
      <button className="product-photo" onClick={() => onOpen(product)}>
        <img className="product-image-primary" src={product.image} alt={product.name} />
        {product.secondaryImage && (
          <img
            className="product-image-secondary"
            src={product.secondaryImage}
            alt={`${product.name} alternate view`}
          />
        )}
        {(sale || product.tag) && (
          <span className="product-tag">{sale ? product.saleLabel || 'SALE' : product.tag}</span>
        )}
        <span className="quick-view">
          Quick view <ArrowUpRight size={14} />
        </span>
      </button>
      <div className="product-meta">
        <div>
          <small>
            {product.id} · {product.category}
          </small>
          <h3>{product.name}</h3>
          <p>{product.color}</p>
        </div>
        <strong className={sale ? 'sale-price' : ''}>
          {sale && <del>PKR {Number(product.price).toLocaleString('en-PK')}</del>} PKR{' '}
          {currentPrice.toLocaleString('en-PK')}
        </strong>
      </div>
    </article>
  );
}
