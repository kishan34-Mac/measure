/**
 * Get natural pixel dimensions of an HTMLImageElement or ImageBitmap.
 */
export function naturalDims(img) {
  if (!img) return { width: 0, height: 0 };
  return {
    width: img.naturalWidth || img.width || 0,
    height: img.naturalHeight || img.height || 0,
  };
}

/**
 * Effective image dimensions after 90-degree rotation steps.
 */
export function imgDims(img, rot) {
  const { width, height } = naturalDims(img);
  if (rot === 0 || rot === 180) {
    return { imgW: width, imgH: height };
  }
  return { imgW: height, imgH: width };
}

/**
 * Base scale mapping the rotated image into target spec (w x h)
 * for either 'crop' (cover) or 'pad' (contain).
 */
export function baseScale(img, rot, spec) {
  const { imgW, imgH } = imgDims(img, rot);
  if (!imgW || !imgH || !spec.w || !spec.h) return 1;
  if (spec.fit === "pad") {
    return Math.min(spec.w / imgW, spec.h / imgH);
  }
  return Math.max(spec.w / imgW, spec.h / imgH);
}

/**
 * Clamp target-pixel offsets ox/oy so the image never leaves unintended
 * blank margins when larger than the target canvas, and centers when smaller.
 */
export function clampOffsets(view, spec) {
  if (!view || !view.img) return;
  const { imgW, imgH } = imgDims(view.img, view.rot);
  const bs = baseScale(view.img, view.rot, spec);
  const sc = bs * view.scale;
  const iw = imgW * sc;
  const ih = imgH * sc;

  if (iw >= spec.w) {
    const maxOx = (iw - spec.w) / 2;
    view.ox = Math.max(-maxOx, Math.min(maxOx, view.ox));
  } else {
    view.ox = 0;
  }

  if (ih >= spec.h) {
    const maxOy = (ih - spec.h) / 2;
    view.oy = Math.max(-maxOy, Math.min(maxOy, view.oy));
  } else {
    view.oy = 0;
  }
}

/**
 * Compute stage display dimensions and backing store dimensions
 * matching the target aspect ratio w:h.
 */
export function layout(w, h, availableWidth) {
  const safeW = Math.max(16, w || 200);
  const safeH = Math.max(16, h || 230);
  const avail = Math.max(120, availableWidth || 520);
  const k = Math.min(520 / safeW, 420 / safeH, avail / safeW);
  const displayW = Math.max(120, Math.round(safeW * k));
  const displayH = Math.max(60, Math.round(safeH * k));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  return {
    displayW,
    displayH,
    backingW: Math.round(displayW * dpr),
    backingH: Math.round(displayH * dpr),
    dpr,
  };
}

/**
 * Paint white background and transformed image onto any 2D context.
 * Shared identically between the interactive stage and the offscreen export canvas.
 */
export function paint(ctx, canvasW, canvasH, spec, view) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasW, canvasH);

  if (view && view.img) {
    clampOffsets(view, spec);
    const k = canvasW / spec.w;
    const bs = baseScale(view.img, view.rot, spec);
    const { width: nw, height: nh } = naturalDims(view.img);

    ctx.translate(canvasW / 2 + view.ox * k, canvasH / 2 + view.oy * k);
    ctx.rotate((view.rot * Math.PI) / 180);
    const totalScale = bs * view.scale * k;
    ctx.scale(totalScale, totalScale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(view.img, -nw / 2, -nh / 2);
  }

  ctx.restore();
}
