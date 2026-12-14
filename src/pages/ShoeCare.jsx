import { Link } from 'react-router-dom';

const careSteps = [
  [
    '01',
    'Brush away surface dust',
    'Use a soft horsehair brush or clean dry cloth after wear. Work gently around seams and welt edges.',
  ],
  [
    '02',
    'Let leather breathe',
    'Allow shoes to rest between wears. If they become damp, let them dry naturally away from direct heat or sunlight.',
  ],
  [
    '03',
    'Use suitable conditioner',
    'Apply a small amount of conditioner made for the leather finish. Test it on a discreet area first and follow the product instructions.',
  ],
  [
    '04',
    'Keep their shape',
    'Use cedar shoe trees when available, or gently stuff shoes with clean acid-free paper while storing them.',
  ],
  [
    '05',
    'Store with care',
    'Keep footwear in a cool, dry place. Use a dust bag and avoid storing leather in sealed plastic for long periods.',
  ],
];

export default function ShoeCare() {
  return (
    <main className="editorial-guide-page wrap">
      <header className="editorial-guide-hero">
        <span className="eyebrow">THE GUL MUHAMMAD STANDARD · AFTERCARE</span>
        <h1>
          Good shoes deserve
          <br />
          <em>good care.</em>
        </h1>
        <p>
          A few considered habits help leather footwear keep its character, comfort and finish for
          longer.
        </p>
      </header>
      <section className="editorial-guide-list">
        {careSteps.map(([number, title, detail]) => (
          <article key={number}>
            <span>{number}</span>
            <div>
              <h2>{title}</h2>
              <p>{detail}</p>
            </div>
          </article>
        ))}
      </section>
      <aside className="editorial-guide-note">
        <span className="eyebrow">A NOTE ON NATURAL MATERIALS</span>
        <p>
          Leather is a natural material. Small differences in grain, shade and texture are part of
          its character. When in doubt about a particular finish, ask our team before using a new
          care product.
        </p>
        <Link to="/contact">Ask our team about shoe care ↗</Link>
      </aside>
    </main>
  );
}
