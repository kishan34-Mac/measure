export const PRESETS = [
  { name: "Photo 200×230 · 50KB", w: 200, h: 230, min: 20, max: 50 },
  { name: "Signature 140×60 · 20KB", w: 140, h: 60, min: 0, max: 20 },
  { name: "Passport 413×531 · 100KB", w: 413, h: 531, min: 0, max: 100 },
  { name: "Profile 400×400 · 200KB", w: 400, h: 400, min: 0, max: 200 },
  { name: "Small file · 100KB", w: 600, h: 600, min: 0, max: 100 },
];

export const DEFAULT_SPEC = {
  w: PRESETS[0].w,
  h: PRESETS[0].h,
  minKB: PRESETS[0].min,
  maxKB: PRESETS[0].max,
  type: "image/jpeg",
  fit: "crop",
};
