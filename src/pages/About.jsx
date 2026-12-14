import Button from '../components/Button';
import images from '../data/images';
import { useStore } from '../context/FirebaseStoreContext';
export default function About() {
  const { db } = useStore();
  const copy = db.siteContent || {};
  return (
    <div className="about-page">
      <section className="about-hero">
        <img src={images.craftsmanship} />
        <div>
          <span className="eyebrow light">FOUNDED 1968 · LAHORE</span>
          <h1>{copy.aboutTitle || 'Three Generations of Master Craft.'}</h1>
          <p>
            {copy.aboutDescription ||
              'What began as a single bench workshop crafting ceremonial Oxfords has grown into a family business dedicated to uncompromising footwear for men, women and children.'}
          </p>
        </div>
      </section>
      <section className="wrap timeline section">
        <span className="eyebrow">MILESTONES</span>
        <h2>A Family Shoemaking Story</h2>
        {[
          [
            '1968',
            'The First Cobbler Bench',
            'Ustad Gul Muhammad opens his original bespoke fitting room, hand-carving hornbeam lasts for bespoke dress Oxfords.',
          ],
          [
            '1994',
            'Goodyear Welt Expansion',
            'The family business introduces 360-degree storm-welted construction and partners with heritage vegetable tanneries.',
          ],
          [
            '2026',
            'Family Shoemakers Online',
            'Launching our digital flagship with dedicated Men’s, Women’s and Kids’ formal leather collections.',
          ],
        ].map(x => (
          <article key={x[0]}>
            <b>{x[0]}</b>
            <div>
              <h3>{x[1]}</h3>
              <p>{x[2]}</p>
            </div>
          </article>
        ))}
      </section>
      <section className="about-story-extra wrap section">
        <p className="about-long-story">
          {copy.aboutStory ||
            'Since 1968, our family has believed that a good pair of shoes should feel right from the first step and keep earning its place for years. We bring together carefully selected materials, practical comfort and thoughtful finishing for men, women and children across Pakistan.'}
        </p>
        <span className="eyebrow">OUR PROMISE</span>
        <h2>Good shoes are built around the way people live.</h2>
        <div className="about-story-grid">
          <article>
            <b>01 · MATERIALS</b>
            <h3>Leather chosen with care</h3>
            <p>
              We look for character, grain and feel—then pair each upper with linings and soles
              selected for comfort, durability and daily use.
            </p>
          </article>
          <article>
            <b>02 · CRAFT</b>
            <h3>Details that earn their place</h3>
            <p>
              From clean stitching to balanced proportions, every detail has a purpose. Our aim is
              footwear that feels considered without feeling complicated.
            </p>
          </article>
          <article>
            <b>03 · SERVICE</b>
            <h3>Support beyond the purchase</h3>
            <p>
              Clear sizing guidance, helpful customer care and practical after-sales support make
              choosing your next pair easier.
            </p>
          </article>
        </div>
      </section>
      <section className="about-cta">
        <span className="eyebrow light">PRIVATE APPOINTMENTS</span>
        <h2>Book a Bespoke Last Fitting.</h2>
        <p>
          Visit our flagship store for a personal foot measurement, leather swatch consultation or
          lifetime resoling drop-off.
        </p>
        <Button href="/collections/all" variant="amber" arrow>
          Explore Collections
        </Button>
      </section>
    </div>
  );
}
