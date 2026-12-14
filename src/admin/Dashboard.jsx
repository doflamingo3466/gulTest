import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import {
  ArrowUpRight,
  Package,
  ClipboardList,
  Users,
  Tag,
  ImagePlus,
  PencilLine,
} from '../components/Icons';
import SalesReport from './SalesReport';

const money = value => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;

export default function Dashboard() {
  const { db } = useStore();
  const orders = db.orders || [];
  const products = db.products || [];
  const customers = db.users || [];
  const pending = orders.filter(order =>
    ['pending', 'confirmed', 'in lasting', 'shipped', 'processing'].includes(
      String(order.status || '').toLowerCase(),
    ),
  ).length;
  const stock = useMemo(
    () => ({
      men: products.filter(product => product.department === 'Men').length,
      women: products.filter(product => product.department === 'Women').length,
      kids: products.filter(product => product.department === 'Kids').length,
    }),
    [products],
  );
  const fulfilment = [
    'Pending',
    'Confirmed',
    'In Lasting',
    'Shipped',
    'Delivered',
    'Cancelled',
  ].map(status => ({
    status,
    count: orders.filter(order => String(order.status || '').toLowerCase() === status.toLowerCase())
      .length,
  }));

  return (
    <div className="admin-content editorial-dashboard">
      <div className="admin-page-title dashboard-masthead">
        <div>
          <span className="eyebrow">GUL MUHAMMAD / DAILY BRIEFING</span>
          <h1>Good business begins with good details.</h1>
          <p>Your store at a glance — orders, customers and the footwear edit.</p>
        </div>
        <div className="dashboard-actions">
          <Link className="btn btn-light" to="/admin/website">
            <PencilLine size={15} /> Edit website
          </Link>
          <a className="btn btn-dark" href="/" target="_blank" rel="noreferrer">
            View storefront <ArrowUpRight size={15} />
          </a>
        </div>
      </div>

      <section className="dashboard-metrics" aria-label="Store performance">
        <article>
          <span>ORDERS TO ACTION</span>
          <b>{pending}</b>
          <small>Pending or being processed</small>
          <i>01 / FULFILMENT</i>
        </article>
        <article>
          <span>REGISTERED CUSTOMERS</span>
          <b>{customers.length}</b>
          <small>Customer accounts on this device</small>
          <i>02 / COMMUNITY</i>
        </article>
        <article>
          <span>ACTIVE FOOTWEAR STYLES</span>
          <b>{products.length}</b>
          <small>Across all departments</small>
          <i>03 / COLLECTION</i>
        </article>
      </section>

      <SalesReport orders={orders} users={customers} />
      <div className="dashboard-editorial-grid">
        <section className="admin-panel dashboard-fulfilment">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ORDER ROOM</span>
              <h2>Fulfilment overview</h2>
            </div>
            <Link to="/admin/orders">Manage orders ↗</Link>
          </div>
          {fulfilment.map(item => (
            <div className="fulfilment-line" key={item.status}>
              <span>{item.status}</span>
              <b>{item.count} orders</b>
            </div>
          ))}
        </section>

        <section className="admin-panel dashboard-departments">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">THE COLLECTION</span>
              <h2>Department mix</h2>
            </div>
            <Link to="/admin/products">Edit catalog ↗</Link>
          </div>
          {[
            ['Men', stock.men, '01'],
            ['Women', stock.women, '02'],
            ['Kids', stock.kids, '03'],
          ].map(([name, count, number]) => (
            <div className="department-editorial-row" key={name}>
              <span>{number}</span>
              <b>{name}</b>
              <strong>
                {count.toString().padStart(2, '0')} <small>styles</small>
              </strong>
            </div>
          ))}
        </section>

        <section className="admin-panel dashboard-recent-orders">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">LATEST ACTIVITY</span>
              <h2>Recent orders</h2>
            </div>
            <Link to="/admin/orders">All orders ↗</Link>
          </div>
          {orders.slice(0, 5).map(order => (
            <div className="dashboard-order-row" key={order.id}>
              <div>
                <b>{order.id}</b>
                <small>
                  {order.name || 'Customer'} · {order.city || 'Pakistan'}
                </small>
              </div>
              <strong>{money(order.total)}</strong>
              <span>{order.status || 'Pending'}</span>
            </div>
          ))}
          {!orders.length && (
            <div className="dashboard-empty">
              <ClipboardList size={25} />
              <b>No orders just yet</b>
              <p>New customer orders will appear here.</p>
            </div>
          )}
        </section>

        <section className="admin-panel dashboard-quick-actions">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">WORKSPACE</span>
              <h2>Quick actions</h2>
            </div>
          </div>
          <Link to="/admin/products">
            <Package />
            <span>
              <b>Add a footwear style</b>
              <small>Update products, sizes and imagery</small>
            </span>
            <ArrowUpRight />
          </Link>
          <Link to="/admin/website">
            <ImagePlus />
            <span>
              <b>Refresh the homepage</b>
              <small>Hero slides, copy and brand story</small>
            </span>
            <ArrowUpRight />
          </Link>
          <Link to="/admin/customers">
            <Users />
            <span>
              <b>View customers</b>
              <small>Accounts and purchase history</small>
            </span>
            <ArrowUpRight />
          </Link>
          <Link to="/admin/coupons">
            <Tag />
            <span>
              <b>Manage promotions</b>
              <small>Discounts and announcement ribbon</small>
            </span>
            <ArrowUpRight />
          </Link>
        </section>
      </div>
    </div>
  );
}