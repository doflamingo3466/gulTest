export default function SectionHeading({ eyebrow, title, copy, link }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {link && (
        <a className="text-link" href={link.href}>
          {link.label} ↗
        </a>
      )}
    </div>
  );
}
