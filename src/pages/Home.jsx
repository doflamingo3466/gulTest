import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/FirebaseStoreContext';
import { departments } from '../data/products';
import homeSlides from '../data/homeSlides';
import images from '../data/images';
import ProductCard from '../components/ProductCard';
import SectionHeading from '../components/SectionHeading';
import Button from '../components/Button';
import { ArrowRight } from '../components/Icons';
import { Link } from 'react-router-dom';
export default function Home() {
  const { db } = useStore();
  const content = {
    heroEyebrow: 'THE NEW SEASON EDIT · 2026',
    heroTitle: 'Crafted for\nEvery Step.',
    heroDescription:
      'Discover handcrafted leather footwear, thoughtfully designed in Pakistan for everyday distinction and the moments that matter.',
    ...(db.siteContent || {}),
  };
  const slides = db.heroSlides?.length ? db.heroSlides : homeSlides;
  const publicReviews = (db.reviews || [])
    .filter(review => review.body && review.rating)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const featuredProducts = db.products.slice(0, 4);
  const activeHeroSlide = slides.length ? slides[activeSlide % slides.length] : null;
  const taggedArrivals = [...db.products].filter(product => /new|season/i.test(product.tag || ''));
  const arrivals = [
    ...taggedArrivals,
    ...db.products.filter(product => !taggedArrivals.some(item => item.id === product.id)),
  ].slice(0, 4);
  // Move the hero image forward automatically; clear the timer when leaving the page.
  useEffect(() => {
    if (!slides.length) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide(current => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  function openProduct(product) {
    navigate(`/product/${product.id}`);
  }
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow light">{content.heroEyebrow}</span>
          <h1>
            {content.heroTitle.split('\n').map((line, index) => (
              <span key={index}>
                {line}
                {index < content.heroTitle.split('\n').length - 1 && <br />}
              </span>
            ))}
          </h1>
          <p>{content.heroDescription}</p>
          <div className="hero-actions">
            <Button href="/collections/men" variant="amber" arrow>
              Shop Men's
            </Button>
            <Button href="/about" variant="outline-light">
              Discover Our Craft
            </Button>
          </div>
          <div className="hero-stats">
            <div>
              <b>210+</b>
              <span>HAND STEPS</span>
            </div>
            <div>
              <b>100%</b>
              <span>CALFSKIN</span>
            </div>
            <div>
              <b>360°</b>
              <span>RESOLEABLE</span>
            </div>
          </div>
        </div>

        {activeHeroSlide && (
          <div className="hero-image hero-carousel">
            <img
              key={activeHeroSlide.image}
              src={activeHeroSlide.image}
              alt={activeHeroSlide.alt || activeHeroSlide.label}
            />
            <div className="hero-image-note">
              <span>{activeHeroSlide.number}</span>
              <b>{activeHeroSlide.label}</b>
            </div>
            <div className="hero-slide-controls" aria-label="Hero slides">
              {slides.map((slide, index) => (
                <button
                  key={`${slide.number}-${slide.image}-${index}`}
                  type="button"
                  className={activeSlide === index ? 'active' : ''}
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Show slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        )}
        <div className="hero-side-label">GUL MUHAMMAD · HANDCRAFTED SINCE 1968</div>
      </section>

      <div className="ticker">
        <span>FULL-GRAIN CALFSKIN</span>
        <i>✳</i>
        <span>GOODYEAR WELTED</span>
        <i>✳</i>
        <span>MADE TO LAST</span>
        <i>✳</i>
        <span>CRAFTED WITH INTENTION</span>
        <i>✳</i>
        <span>FULL-GRAIN CALFSKIN</span>
      </div>

      <section className="section departments wrap">
        <SectionHeading
          eyebrow="SHOP BY DEPARTMENT"
          title="Tailored Leather for Every Generation"
          copy="A considered collection for every occasion, every age and every generation."
          link={{ href: '/collections/all', label: 'View all departments' }}
        />
        <div className="department-grid">
          {departments.map((department, index) => (
            <article className={`department-card dept-${index}`} key={department.name}>
              <img src={department.image} alt={`${department.name} footwear`} />
              <div className="department-overlay">
                <small>
                  {department.count} · 0{index + 1}
                </small>
                <h3>
                  {department.name === 'Kids'
                    ? "Children's Footwear"
                    : `${department.name}'s Footwear`}
                </h3>
                <p>{department.desc}</p>
                <a href={`/collections/${department.name.toLowerCase()}`}>
                  {department.cta} <ArrowRight size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section new-arrivals wrap">
        <SectionHeading
          eyebrow="JUST LANDED · THE LATEST EDIT"
          title="New Arrivals"
          copy="Fresh silhouettes, considered materials and new-season details from the shoemakers."
          link={{ href: '/collections/all?sort=new', label: 'Explore new arrivals' }}
        />
        <div className="product-grid">
          {arrivals.map(product => (
            <ProductCard key={product.id} product={product} onOpen={openProduct} />
          ))}
        </div>
      </section>

      <section className="review-section review-ribbon-section">
        <div className="wrap">
          <div className="review-heading-row">
            <div>
              <span className="eyebrow">VERIFIED BUYERS</span>
              <h2>Words from Our Customers</h2>
              <p>Honest experiences, shared after the first steps.</p>
            </div>
            <Link className="review-view-all" to="/reviews">
              View all reviews <ArrowRight size={15} />
            </Link>
          </div>
          {publicReviews.length ? (
            <div className="review-ribbon-viewport">
              <div className="review-ribbon-track">
                {[...publicReviews, ...publicReviews].map((review, index) => (
                  <article className="review-ribbon-card" key={`${review.id}-${index}`}>
                    <div className="stars" aria-label={`${review.rating} out of 5 stars`}>
                      {'★'.repeat(review.rating)}
                      {'☆'.repeat(5 - review.rating)}
                    </div>
                    <h3>{review.title}</h3>
                    <blockquote>“{review.body}”</blockquote>
                    <b>{review.customerName}</b>
                    <small>
                      {review.productName} ·{' '}
                      <span className="verified-review-label">VERIFIED PURCHASE</span>
                    </small>
                    {review.adminReply && (
                      <div className="public-admin-reply">
                        <b>Shoemakers response</b>
                        <p>{review.adminReply}</p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="reviews-empty-public">
              <div className="stars">★★★★★</div>
              <h3>Be the first to share your experience.</h3>
              <p>
                Once your order is delivered, you can leave a review from your customer account.
              </p>
              <a href="/account">Visit your account ↗</a>
            </div>
          )}
        </div>
      </section>

      <section className="popular-categories wrap">
        <div className="popular-heading">
          <span className="eyebrow">FIND YOUR NEXT PAIR</span>
          <h2>
            Popular <em>Categories.</em>
          </h2>
          <p>Shop the silhouettes customers return to, season after season.</p>
        </div>
        <div className="popular-category-links">
          {['Oxfords', 'Loafers', 'Derbies', 'Heels', 'Flats', 'Sandals'].map((category, index) => (
            <a key={category} href={`/collections/all?style=${encodeURIComponent(category)}`}>
              <span>0{index + 1}</span>
              <b>{category}</b>
              <ArrowRight size={17} />
            </a>
          ))}
        </div>
      </section>

      <section className="section collection-band">
        <div className="wrap">
          <SectionHeading
            eyebrow="SIGNATURE SILHOUETTES"
            title="The Heritage Formal Edit"
            copy="The pairs that define our shoemakers. Built slowly, worn for years."
            link={{ href: '/collections/all', label: 'Explore all pairs' }}
          />
          <div className="filter-row">
            <span>01 — SIGNATURE COLLECTION</span>
            <div>
              <a href="/collections/men">Oxfords</a>
              <a href="/collections/men">Monks</a>
              <a href="/collections/men">Loafers</a>
              <a href="/collections/men">Derbies</a>
            </div>
          </div>
          <div className="product-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} onOpen={openProduct} />
            ))}
          </div>
        </div>
      </section>

      <section className="craft-section">
        <div className="craft-photo">
          <img src={images.craftsmanship} alt="Shoemakers craftsmanship" />
          <span>THE SHOEMAKERS · LAHORE</span>
        </div>
        <div className="craft-copy">
          <span className="eyebrow">INSIDE THE SHOEMAKERS</span>
          <h2>
            Stitched by Hand.
            <br />
            <em>Molded to Your Stride.</em>
          </h2>
          <p>
            Every Gul Muhammad dress shoe rests on a vegetable-tanned oak-bark sole filled with
            natural Portuguese cork. Over weeks of wear, the footbed forms a custom impression of
            your arch.
          </p>
          <div className="craft-points">
            <div>
              <b>01</b>
              <span>
                <strong>Full-Grain Calfskin</strong>
                <small>
                  Drum-dyed hides hand-burnished with carnauba wax for a deep, personal patina.
                </small>
              </span>
            </div>
            <div>
              <b>02</b>
              <span>
                <strong>Lifetime Resoling Service</strong>
                <small>
                  Return any Goodyear-welted pair to our workshop for full sole renewal.
                </small>
              </span>
            </div>
            <div>
              <b>03</b>
              <span>
                <strong>Made with Intention</strong>
                <small>Careful lasting, hand-finishing and considered details at every step.</small>
              </span>
            </div>
          </div>
          <Button href="/craft" variant="dark" arrow>
            Explore Our Craft
          </Button>
        </div>
      </section>

      <section className="section feature-split wrap">
        <div className="feature-copy">
          <span className="eyebrow">THE WOMEN'S SHOEMAKERS</span>
          <h2>
            Structured Poise
            <br />
            in <em>Saddle Calf.</em>
          </h2>
          <p>
            Architectural block heels, oxblood loafers and pointed slingbacks with cushioned kidskin
            linings for all-day comfort.
          </p>
          <Button href="/collections/women" variant="dark" arrow>
            Shop Women's Leather
          </Button>
        </div>
        <div className="feature-image">
          <img src={images.hero.women} alt="Women's leather footwear" />
          <span>02 / WOMEN'S LEATHER</span>
        </div>
      </section>

      <section className="kids-banner">
        <img src={images.hero.kids} alt="Children's occasion footwear" />
        <div>
          <span className="eyebrow light">YOUTH & CEREMONIAL</span>
          <h2>
            Heirloom Dress Shoes
            <br />
            for <em>Little Legends.</em>
          </h2>
          <p>
            Flexible soles, breathable leather interiors and reinforced toe caps for the moments
            worth remembering.
          </p>
          <Button href="/collections/kids" variant="amber" arrow>
            Explore Kids' Footwear
          </Button>
        </div>
      </section>

      <section className="section promise-section wrap">
        <SectionHeading
          eyebrow="THE GUL MUHAMMAD STANDARD"
          title="Bespoke Care & Fitting Promise"
          copy="Thoughtful details that make every pair feel like it was made just for you."
        />
        <div className="promise-grid">
          <div>
            <span className="promise-icon">01</span>
            <h3>Half-Size Last Precision</h3>
            <p>
              Available in an extended size range with narrow, standard and wide fitting guidance
              for an exact instep lock.
            </p>
          </div>
          <div>
            <span className="promise-icon">02</span>
            <h3>Aromatic Cedar Trees</h3>
            <p>Selected premium orders include unvarnished red cedar shoe trees.</p>
          </div>
          <div>
            <span className="promise-icon">03</span>
            <h3>30-Day Home Trial</h3>
            <p>
              Try your pair on carpeted surfaces at home with complimentary size exchanges and
              prepaid return labels.
            </p>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <span className="eyebrow light">THE NEXT GENERATION OF AN HEIRLOOM</span>
        <h2>Find Your Forever Pair.</h2>
        <p>Discover the collection. Find your fit. Make it yours.</p>
        <Button href="/collections/all" variant="amber" arrow>
          Explore the Collection
        </Button>
      </section>
    </div>
  );
}
