import images from '../data/images';
import { Link } from 'react-router-dom';

const principles = [
  [
    'Material',
    'We consider the grain, feel and finish of each material, selecting combinations that suit the intended style and everyday use.',
  ],
  [
    'Construction',
    'Balanced proportions, careful stitching and considered finishing bring the upper, lining and sole together as one complete shoe.',
  ],
  [
    'Fit',
    'A shoe should feel secure without feeling restrictive. Last shape and sizing guidance are part of the experience, not an afterthought.',
  ],
];

export default function Craftsmanship() {
  return (
    <main className="craftsmanship-page">
      <section className="craftsmanship-hero">
        <img src={images.craftsmanship} alt="Shoemaking craftsmanship" />
        <div>
          <span className="eyebrow light">THE WORK BEHIND THE SHOE</span>
          <h1>
            Made with
            <br />
            <em>intention.</em>
          </h1>
          <p>
            Thoughtful materials, balanced construction and finishing that respects the purpose of
            every pair.
          </p>
        </div>
      </section>
      <section className="wrap craftsmanship-principles">
        <span className="eyebrow">OUR APPROACH</span>
        <h2>Every detail has a reason.</h2>
        <div>
          {principles.map(([title, detail], index) => (
            <article key={title}>
              <b>0{index + 1}</b>
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
        <p className="craftsmanship-footnote">
          Craftsmanship is a practice of care and consistency. Product construction and materials
          may vary by style; please refer to each product page for its specific details.
        </p>
        <Link to="/collections/all">Explore the collection ↗</Link>
      </section>
    </main>
  );
}
