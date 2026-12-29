import { fmtKB } from "./format.js";

const VERDICT_LABELS = {
  ok: "✓ Ready for form",
  warn: "! Check carefully",
  bad: "✕ Requirements not met",
};

/**
 * Build pass/warn/fail checklist items and overall verdict from generated file stats.
 */
export function buildChecklist({ size, w, h, minKB, maxKB, type, q, reached }) {
  const items = [];
  const s = fmtKB(size);

  items.push(["ok", `Dimensions OK: ${w}×${h} px`]);

  if (maxKB > 0) {
    if (size <= maxKB * 1024) {
      items.push(["ok", `Size ${s}, within the ${maxKB} KB limit`]);
    } else {
      items.push([
        "bad",
        `Size is ${s}, over ${maxKB} KB. Reduce dimensions or choose JPG/WebP.`,
      ]);
    }
  }

  if (minKB > 0) {
    if (size >= minKB * 1024) {
      items.push(["ok", `Meets minimum ${minKB} KB requirement`]);
    } else {
      items.push([
        "warn",
        `Size is ${s}, under ${minKB} KB. Photo is too plain — try a more detailed photo or PNG.`,
      ]);
    }
  }

  if (type === "image/png" && maxKB > 0 && size > maxKB * 1024) {
    items.push([
      "warn",
      "PNG quality cannot be reduced, so try choosing JPG.",
    ]);
  }

  if (q !== null && q < 0.35 && reached) {
    items.push([
      "warn",
      "Quality had to be reduced significantly. If the face looks blurry, try slightly smaller dimensions or raise the KB limit if allowed.",
    ]);
  }

  let verdict = "ok";
  for (const [level] of items) {
    if (level === "bad") {
      verdict = "bad";
      break;
    }
    if (level === "warn") {
      verdict = "warn";
    }
  }

  return {
    items,
    verdict,
    verdictLabel: VERDICT_LABELS[verdict],
  };
}
