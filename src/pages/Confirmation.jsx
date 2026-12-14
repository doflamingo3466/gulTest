import { Link, useParams } from 'react-router-dom';
export default function Confirmation() {
  const { id } = useParams();
  return (
    <div className="confirmation">
      <span className="eyebrow">ORDER RECEIVED</span>
      <div className="confirm-check">✓</div>
      <h1>Thank You.</h1>
      <p>
        Your order <b>{id}</b> has been placed in our shoemakers queue.
      </p>
      <p>
        Your order has been received. Our team will keep you updated as it is prepared and
        dispatched.
      </p>
      <Link className="btn btn-dark" to="/collections/all">
        Continue Exploring ↗
      </Link>
    </div>
  );
}
