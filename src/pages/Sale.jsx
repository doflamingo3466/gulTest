import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import ProductCard from '../components/ProductCard';
import images from '../data/images';
export default function Sale() {
  const { db } = useStore();
  const navigate = useNavigate();
  const saleItems = db.products.filter(
    product =>
      product.onSale &&
      Number(product.salePrice) > 0 &&
      Number(product.salePrice) < Number(product.price),
  );
  return (
    <div className="sale-page">
      <section className="sale-hero" style={{ '--sale-image': `url("${images.sale}")` }}>
        <p className="eyebrow">THE SHOEMAKERS SALE</p>
        <h1>
          Considered pairs.
          <br />
          <em>Exceptional value.</em>
        </h1>
        <p>
          Explore selected styles marked down by the shoemakers. Limited pairs, while stocks last.
        </p>
        <span>GUL MUHAMMAD · PRIVATE SALE</span>
      </section>
      <section className="wrap sale-results">
        <div className="sale-heading">
          <div>
            <p className="eyebrow">SELECTED STYLES</p>
            <h2>Sale Collection</h2>
          </div>
          <span>{saleItems.length} styles</span>
        </div>
        {saleItems.length ? (
          <div className="product-grid">
            {saleItems.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={item => navigate(`/product/${item.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No sale styles are available right now. Check back soon for new offers.
          </div>
        )}
      </section>
    </div>
  );
}
