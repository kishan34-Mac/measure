export const STRINGS = {
  brandName: "NAAP",
  brandHindi: "measure",
  privacyChip: "No uploads · 100% in your browser",

  heroTitlePrefix: "Form requirements,",
  heroTitleMark: "met in one click",
  heroTitleSuffix: ".",
  heroSub:
    "\"Photo must be 200×230 px and under 50 KB\" — every online form has a rule like this. Drop in your photo or signature, enter the specs, and NAAP resizes it to match. Your photo is never uploaded anywhere.",

  card1Title: "Choose photo",
  dropTitle: "📷 Drop a photo here or click to browse",
  dropSub: "JPG, PNG, WebP. Works directly with your phone camera too",

  card2Title: "Enter form specs",
  presetNote:
    "Presets are common examples only. Check your form's official notice and enter the exact specs.",
  labelW: "Width",
  labelH: "Height",
  labelMinKB: "Minimum size",
  labelMaxKB: "Maximum size",
  unitPx: "px",
  unitKB: "KB",
  labelFormat: "Format",
  formatOptions: [
    { value: "image/jpeg", label: "JPG" },
    { value: "image/webp", label: "WebP" },
    { value: "image/png", label: "PNG (larger file)" },
  ],
  labelFit: "Fit mode",
  fitOptions: [
    { value: "crop", label: "Crop (fill frame)" },
    { value: "pad", label: "Pad (full photo, white borders)" },
  ],

  card3Title: "Adjust position",
  rotateLeft: "⟲ 90°",
  rotateRight: "⟳ 90°",
  resetBtn: "Reset",
  stageHint: "Drag the image to reposition and use the slider to zoom. Keep the face centered.",
  stageEmptyHint: "Choose a photo from above or on the left",
  generateBtn: "⚙️ Generate",
  generateBusyBtn: "⏳ Generating…",

  resultTitle: "Your file is ready",
  statSize: "File size",
  statDims: "Dimensions",
  statFormat: "Format",
  statQuality: "Quality",
  downloadBtn: "⬇ Download",
  anotherFileBtn: "Another file",

  faqs: [
    {
      q: "Is my photo uploaded anywhere?",
      a: "No. Everything runs inside your browser. You can even disconnect from the internet and use it offline.",
    },
    {
      q: "How does it hit the exact KB limit?",
      a: "NAAP tests up to 12 quality levels and picks the highest quality that fits within your size limit.",
    },
    {
      q: "What if the file is still too large?",
      a: "Switch to JPG or WebP. PNG is lossless so quality cannot be reduced, which keeps files larger.",
    },
  ],

  footerNote:
    "Always double-check the exact requirements in your form's official notice. NAAP only resizes and compresses your image.",
  footerVersion: "v1.0 · frontend only",

  toasts: {
    notImage: "This doesn't look like an image file",
    tooLarge: "File is too large (choose one under 40 MB)",
    decodeError: "Couldn't open this image. Try a JPG or PNG",
    minGreaterThanMax: "Minimum size cannot be larger than maximum size",
    webpUnsupported: "WebP isn't supported in this browser; exporting as JPG instead",
    formatUnsupported: "This format isn't supported; exporting as JPG instead",
    generateError: "Something went wrong. Please try again",
  },
};
