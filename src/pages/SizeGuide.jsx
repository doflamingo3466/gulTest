import { Link } from 'react-router-dom';

const sizeRows = [
  ['39', '24.5 cm'],
  ['40', '25.0 cm'],
  ['41', '25.5 cm'],
  ['42', '26.0 cm'],
  ['43', '27.0 cm'],
  ['44', '27.5 cm'],
  ['45', '28.0 cm'],
  ['46', '29.0 cm'],
];

export default function SizeGuide() {
  return (
    <main className="editorial-guide-page wrap">
      <header className="editorial-guide-hero">
        <span className="eyebrow">FIND YOUR FIT</span>
        <h1>
          The right fit
          <br />
          <em>starts here.</em>
        </h1>
        <p>
          Use this guide as a starting point. Fit can vary by last, style and construction, so
          contact us if you are between sizes.
        </p>
      </header>
      <section className="size-guide-grid">
        <article>
          <span className="eyebrow">01 · MEASURE</span>
          <h2>Measure your foot</h2>
          <p>
            Stand on a sheet of paper with your heel lightly against a wall. Mark the tip of your
            longest toe and measure the distance from the wall to the mark. Measure both feet and
            use the longer measurement.
          </p>
        </article>
        <article>
          <span className="eyebrow">02 · COMPARE</span>
          <h2>Compare the length</h2>
          <p>
            Compare your foot length with the approximate chart below. These centimetre values are a
            general reference, not a guaranteed conversion for every shoe last.
          </p>
        </article>
      </section>
      <div className="size-guide-table-wrap">
        <table className="size-guide-table">
          <thead>
            <tr>
              <th>EU size</th>
              <th>Approx. foot length</th>
            </tr>
          </thead>
          <tbody>
            {sizeRows.map(([size, length]) => (
              <tr key={size}>
                <td>{size}</td>
                <td>{length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className="editorial-guide-note">
        <span className="eyebrow">NEED A SECOND OPINION?</span>
        <p>
          For a more confident choice, share your usual size and foot measurement with our team. We
          can help you consider the fit of a particular style.
        </p>
        <Link to="/contact">Get sizing assistance ↗</Link>
      </aside>
    </main>
  );
}
