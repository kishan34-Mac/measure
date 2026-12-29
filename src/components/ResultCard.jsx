import { useEffect, useRef } from "react";
import { STRINGS } from "../data/strings.js";
import { fmtKB, formatLabel } from "../lib/format.js";

const LEVEL_ICONS = {
  ok: "✅",
  warn: "⚠️",
  bad: "❌",
};

export function ResultCard({ result, onAnotherFile }) {
  const cardRef = useRef(null);

  useEffect(() => {
    if (result && !result.skipScroll && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [result]);

  if (!result) return null;

  const qualityText =
    result.q === null ? "—" : `${Math.round(result.q * 100)}%`;

  return (
    <section
      ref={cardRef}
      className="card result-card"
      aria-labelledby="result-title"
    >
      <div className="result-head">
        <h2 id="result-title" className="card-title hi">
          {STRINGS.resultTitle}
        </h2>
        <span className={`verdict-badge is-${result.verdict} hi`}>
          {result.verdictLabel}
        </span>
      </div>

      <div className="result-body">
        <div className="result-thumb-wrap">
          <img
            src={result.thumbUrl}
            width={result.thumbW}
            height={result.thumbH}
            alt="Generated preview"
            className="result-thumb"
          />
        </div>

        <div className="result-stats">
          <div className="stat-tile">
            <span className="stat-label hi">{STRINGS.statSize}</span>
            <span className="stat-value mono">{fmtKB(result.size)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label hi">{STRINGS.statDims}</span>
            <span className="stat-value mono">
              {result.w}×{result.h} px
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-label hi">{STRINGS.statFormat}</span>
            <span className="stat-value mono">{formatLabel(result.type)}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-label hi">{STRINGS.statQuality}</span>
            <span className="stat-value mono">{qualityText}</span>
          </div>
        </div>
      </div>

      <ul className="checklist hi">
        {result.items.map(([level, text], idx) => (
          <li key={idx} className={`check-item is-${level}`}>
            <span className="check-icon" aria-hidden="true">
              {LEVEL_ICONS[level]}
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <div className="result-actions">
        <a
          href={result.url}
          download={result.filename}
          className="btn btn-lime hi"
        >
          {STRINGS.downloadBtn}
        </a>
        <button
          type="button"
          className="btn btn-secondary hi"
          onClick={onAnotherFile}
        >
          {STRINGS.anotherFileBtn}
        </button>
      </div>
    </section>
  );
}
