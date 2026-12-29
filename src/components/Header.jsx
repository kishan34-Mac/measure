import { STRINGS } from "../data/strings.js";

export function Header() {
  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <span className="brand-mark-inner" />
        </span>
        <span className="brand-name">{STRINGS.brandName}</span>
        <span className="brand-hindi hi">{STRINGS.brandHindi}</span>
      </div>
      <div className="privacy-chip hi">
        <span className="chip-dot" aria-hidden="true" />
        <span>{STRINGS.privacyChip}</span>
      </div>
    </header>
  );
}
