import { useStore } from '../context/FirebaseStoreContext';
import { Loader2 } from '../components/Icons';

const money = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
const normalizeEmail = email =>
  String(email || '')
    .trim()
    .toLowerCase();

export default function CustomersAdmin() {
  const { db } = useStore();
  const customers = db.users.map(user => {
    const customerOrders = db.orders.filter(
      order => normalizeEmail(order.email) === normalizeEmail(user.email),
    );
    const lifetimeSpend = customerOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return {
      ...user,
      orderCount: customerOrders.length,
      lifetimeSpend,
      lastOrder: customerOrders[0]?.date || null,
    };
  });

  return (
    <div className="admin-content">
      <div className="admin-page-title">
        <div>
          <h1>Shoemakers Customers</h1>
          <p>
            Lifetime spending is calculated from every order associated with each customer's email.
          </p>
        </div>
      </div>
      <section className="admin-panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>ORDERS</th>
                <th>LIFETIME SPEND</th>
                <th>LAST ORDER</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(customer => (
                <tr key={customer.uid || normalizeEmail(customer.email)}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.orderCount}</td>
                  <td>
                    <b>{money(customer.lifetimeSpend)}</b>
                  </td>
                  <td>
                    {customer.lastOrder ? new Date(customer.lastOrder).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!customers.length && <p className="admin-empty">No customer accounts registered yet.</p>}
      </section>
    </div>
  );
}