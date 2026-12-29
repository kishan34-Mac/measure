import { STRINGS } from "../data/strings.js";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <h1 id="hero-heading" className="hero-title hi">
        {STRINGS.heroTitlePrefix}
        <br />
        <mark>{STRINGS.heroTitleMark}</mark>
        {STRINGS.heroTitleSuffix}
      </h1>
      <p className="hero-sub hi">{STRINGS.heroSub}</p>
    </section>
  );
}
