import { notify } from '../utils/notify';
import { NavLink } from 'react-router-dom';
import { Instagram, Facebook, Mail } from '../components/Icons';
import { useStore } from '../context/FirebaseStoreContext';
export default function Footer() {
  const { db } = useStore();
  const content = db.siteContent || {};
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <span className="eyebrow">THE GUL MUHAMMAD STANDARD</span>
          <h2>
            Made to be worn.
            <br />
            Made to be kept.
          </h2>
          <p>
            {content.footerMessage ||
              'Handcrafted formal and heritage leather footwear for men, women and children since 1968.'}
          </p>
          <div className="socials">
            <a href="#instagram">
              <Instagram />
            </a>
            <a href="#facebook">
              <Facebook />
            </a>
            <a href={`mailto:${content.contactEmail || 'shoemakers@gulmuhammad.pk'}`}>
              <Mail />
            </a>
          </div>
        </div>
        <div>
          <h4>Collections</h4>
          <NavLink to="/collections/men">Men's Formal</NavLink>
          <NavLink to="/collections/women">Women's Leather</NavLink>
          <NavLink to="/collections/kids">Kids' Dress</NavLink>
          <NavLink to="/collections/all">All Footwear</NavLink>
          <NavLink to="/sale">Sale</NavLink>
        </div>
        <div>
          <h4>The Shoemakers</h4>
          <NavLink to="/about">Our Heritage</NavLink>
          <NavLink to="/craft">Craftsmanship</NavLink>
          <NavLink to="/care">Shoe Care & Trees</NavLink>
          <NavLink to="/size-guide">Last & Size Guide</NavLink>
          <NavLink to="/contact">Contact Us</NavLink>
        </div>
        <div className="newsletter">
          <h4>Notes from Gul Muhammad</h4>
          <p>Early access to small-batch releases, private fittings and considered updates.</p>
          <form
            onSubmit={e => {
              e.preventDefault();
              notify('Thank you for joining the Shoemakers list.', 'success');
            }}
          >
            <input type="email" placeholder="Email address" required />
            <button>Join ↗</button>
          </form>
          <small>By subscribing, you agree to receive Shoemakers correspondence.</small>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Gul Muhammad Shoemakers. All rights reserved.</span>
        <span>CRAFTED IN FULL-GRAIN CALFSKIN</span>
        <span className="footer-policy-links">
          <NavLink to="/delivery">Delivery</NavLink>
          <NavLink to="/returns">Returns & Exchanges</NavLink>
          <NavLink to="/policies">Store Policies</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </span>
      </div>
    </footer>
  );
}
