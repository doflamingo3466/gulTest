import { Link } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';

const defaultPolicies = [
  {
    title: '7-Day Returns & Exchanges',
    detail:
      'You may request a return or exchange within 7 days of receiving your order. Items must be unworn, unused and returned with their original packaging and tags. Contact our support team with your order number before sending anything back. The team will confirm eligibility and the return instructions.',
  },
  {
    title: 'Delivery Across Pakistan',
    detail:
      'We deliver to serviceable addresses across Pakistan. Orders are reviewed and confirmed by our team before dispatch. Delivery estimates and any applicable charges are shared during order confirmation. Please provide a complete address, active phone number and postal code to avoid delays.',
  },
  {
    title: 'Order Confirmation & Changes',
    detail:
      'After placing an order, our team may contact you to confirm product sizes, address and payment preference. If you need to change or cancel an order, contact us as soon as possible. Changes may not be possible after the parcel has been dispatched.',
  },
  {
    title: 'Payments',
    detail:
      'Available payment methods are shown at checkout. Cash on Delivery, where offered, is payable when the parcel arrives. For advance payments, follow only the payment instructions confirmed by our official team and keep your transaction reference.',
  },
  {
    title: 'Product Size & Fit',
    detail:
      'Please review the available size options and product information before ordering. If you are unsure about sizing, contact our team before checkout. Fit can vary slightly by style and construction, so we are happy to help you choose.',
  },
  {
    title: 'Product Care & Condition',
    detail:
      'Leather and other natural materials may show subtle variations in grain, tone and finish. These characteristics are part of the material. Keep footwear clean and dry, allow it to rest between wears and use suitable care products for its material.',
  },
  {
    title: 'Support & Complaints',
    detail:
      'For delivery questions, product concerns, returns or complaints, contact us through the Contact page and include your order number. Our team will review the request and respond with the next steps. We aim to resolve concerns fairly and promptly.',
  },
];

export default function StorePolicy({ type }) {
  const { db } = useStore();
  const saved = db.siteContent?.policies;
  const policies = Array.isArray(saved) ? saved : defaultPolicies;
  if (type === 'delivery' || type === 'returns') {
    const item =
      policies[type === 'delivery' ? 1 : 0] || defaultPolicies[type === 'delivery' ? 1 : 0];
    return (
      <section className="policy-page wrap">
        <p className="policy-kicker">GUL MUHAMMAD SHOEMAKERS</p>
        <h1>{item.title}</h1>
        <p className="policy-intro">
          Clear information, with help from our team whenever you need it.
        </p>
        <div className="policy-copy">
          <p>{item.detail}</p>
        </div>
        <p className="policy-contact">
          Need help? <Link to="/contact">Contact our team ↗</Link>
        </p>
      </section>
    );
  }
  return (
    <section className="policy-page wrap">
      <p className="policy-kicker">GUL MUHAMMAD SHOEMAKERS · CUSTOMER CARE</p>
      <h1>Store Policies</h1>
      <p className="policy-intro">
        Straightforward guidance for ordering, delivery, fit and aftercare.
      </p>
      <div className="policy-list">
        {policies.map((policy, index) => (
          <article className="policy-item" key={`${policy.title}-${index}`}>
            <span className="policy-number">0{index + 1}</span>
            <div>
              <h2>{policy.title}</h2>
              <p>{policy.detail}</p>
            </div>
          </article>
        ))}
        {!policies.length && (
          <p>
            Our store policies are being updated. Please contact our team if you need assistance.
          </p>
        )}
      </div>
      <p className="policy-contact">
        Need help with an order? <Link to="/contact">Contact our team ↗</Link>
      </p>
    </section>
  );
}
