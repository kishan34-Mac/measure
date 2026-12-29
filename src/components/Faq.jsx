import { STRINGS } from "../data/strings.js";

export function Faq() {
  return (
    <section className="faq-grid" aria-label="Frequently asked questions">
      {STRINGS.faqs.map((item) => (
        <article key={item.q} className="faq-card">
          <h3 className="faq-q hi">{item.q}</h3>
          <p className="faq-a hi">{item.a}</p>
        </article>
      ))}
    </section>
  );
}
