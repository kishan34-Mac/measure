const encodeSupportCache = new Map();

/**
 * Wrap canvas.toBlob in a Promise with a 6000ms safety timeout and try/catch
 * so an unresponsive or unsupported encoder never hangs the UI.
 */
export function toBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (blob) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(blob || null);
    };

    const timer = setTimeout(() => {
      finish(null);
    }, 6000);

    try {
      canvas.toBlob(
        (blob) => {
          finish(blob);
        },
        type,
        quality
      );
    } catch {
      finish(null);
    }
  });
}

/**
 * Verify whether the browser natively encodes the requested MIME type.
 * Caches results per MIME type. PNG is always supported.
 */
export async function canEncode(type) {
  if (type === "image/png") return true;
  if (encodeSupportCache.has(type)) {
    return encodeSupportCache.get(type);
  }

  const probe = document.createElement("canvas");
  probe.width = 8;
  probe.height = 8;
  const ctx = probe.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 8, 8);
  }

  const blob = await toBlob(probe, type, 0.8);
  const supported = Boolean(blob && blob.type === type);
  encodeSupportCache.set(type, supported);
  return supported;
}

/**
 * Encode canvas into the target MIME type within maxBytes.
 * Uses single-shot for PNG and 10-iteration binary search (0.05..0.98) for JPEG/WebP.
 */
export async function encodeToLimit(canvas, type, maxBytes) {
  if (type === "image/png") {
    const blob = await toBlob(canvas, "image/png");
    if (!blob) return null;
    return {
      blob,
      q: null,
      reached: blob.size <= maxBytes,
    };
  }

  const hiBlob = await toBlob(canvas, type, 0.98);
  if (!hiBlob) return null;
  if (hiBlob.size <= maxBytes) {
    return {
      blob: hiBlob,
      q: 0.98,
      reached: true,
    };
  }

  const loBlob = await toBlob(canvas, type, 0.05);
  if (!loBlob) return null;
  if (loBlob.size > maxBytes) {
    return {
      blob: loBlob,
      q: 0.05,
      reached: false,
    };
  }

  let lo = 0.05;
  let hi = 0.98;
  let best = {
    blob: loBlob,
    q: 0.05,
    reached: true,
  };

  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    const candidate = await toBlob(canvas, type, mid);
    if (!candidate) {
      return best;
    }
    if (candidate.size <= maxBytes) {
      best = {
        blob: candidate,
        q: mid,
        reached: true,
      };
      lo = mid;
    } else {
      hi = mid;
    }
  }

  return best;
}
