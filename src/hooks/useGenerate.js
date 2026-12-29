import { useCallback, useEffect, useRef, useState } from "react";
import { STRINGS } from "../data/strings.js";
import { clampOffsets, paint } from "../lib/canvas.js";
import { buildChecklist } from "../lib/checklist.js";
import { canEncode, encodeToLimit } from "../lib/encode.js";
import { extForType, safeName } from "../lib/format.js";

function createThumbnailUrl(sourceCanvas, w, h) {
  const k = Math.min(1, 200 / w, 240 / h);
  const tw = Math.max(1, Math.round(w * k));
  const th = Math.max(1, Math.round(h * k));
  const thumb = document.createElement("canvas");
  thumb.width = tw;
  thumb.height = th;
  const ctx = thumb.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(sourceCanvas, 0, 0, tw, th);
  try {
    return { url: thumb.toDataURL("image/png"), width: tw, height: th };
  } catch {
    return null;
  }
}

export function useGenerate({ viewRef, fileMeta, onToast, onFallbackType }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const busyRef = useRef(false);
  const resultUrlRef = useRef(null);

  const revokeResultUrl = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeResultUrl();
    };
  }, [revokeResultUrl]);

  const clearResult = useCallback(() => {
    revokeResultUrl();
    setResult(null);
  }, [revokeResultUrl]);

  const generate = useCallback(
    async (spec, { skipScroll = false } = {}) => {
      if (busyRef.current) return null;
      if (!viewRef.current.img) return null;

      if (spec.minKB > spec.maxKB) {
        onToast(STRINGS.toasts.minGreaterThanMax);
        return null;
      }

      busyRef.current = true;
      setBusy(true);

      try {
        const offscreen = document.createElement("canvas");
        offscreen.width = spec.w;
        offscreen.height = spec.h;
        const ctx = offscreen.getContext("2d");
        if (!ctx) {
          onToast(STRINGS.toasts.generateError);
          return null;
        }

        clampOffsets(viewRef.current, spec);
        paint(ctx, spec.w, spec.h, spec, viewRef.current);

        let finalType = spec.type;
        const supported = await canEncode(finalType);
        if (!supported) {
          onToast(
            finalType === "image/webp"
              ? STRINGS.toasts.webpUnsupported
              : STRINGS.toasts.formatUnsupported
          );
          finalType = "image/jpeg";
          if (onFallbackType) {
            onFallbackType("image/jpeg");
          }
        }

        const encoded = await encodeToLimit(
          offscreen,
          finalType,
          spec.maxKB * 1024
        );
        if (!encoded || !encoded.blob) {
          onToast(STRINGS.toasts.generateError);
          return null;
        }

        revokeResultUrl();
        const url = URL.createObjectURL(encoded.blob);
        resultUrlRef.current = url;

        const checklist = buildChecklist({
          size: encoded.blob.size,
          w: spec.w,
          h: spec.h,
          minKB: spec.minKB,
          maxKB: spec.maxKB,
          type: finalType,
          q: encoded.q,
          reached: encoded.reached,
        });

        const thumb = createThumbnailUrl(offscreen, spec.w, spec.h);
        const base = safeName(fileMeta?.name);
        const ext = extForType(finalType);
        const filename = `naap-${base}-${spec.w}x${spec.h}.${ext}`;

        const nextResult = {
          url,
          thumbUrl: thumb ? thumb.url : url,
          thumbW: thumb ? thumb.width : Math.min(200, spec.w),
          thumbH: thumb ? thumb.height : Math.min(240, spec.h),
          filename,
          size: encoded.blob.size,
          w: spec.w,
          h: spec.h,
          type: finalType,
          q: encoded.q,
          reached: encoded.reached,
          verdict: checklist.verdict,
          verdictLabel: checklist.verdictLabel,
          items: checklist.items,
          skipScroll,
        };

        window.__naapResult = {
          size: nextResult.size,
          type: nextResult.type,
          w: nextResult.w,
          h: nextResult.h,
          q: nextResult.q,
          reached: nextResult.reached,
          verdict: nextResult.verdict,
        };

        setResult(nextResult);
        return nextResult;
      } catch {
        onToast(STRINGS.toasts.generateError);
        return null;
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [fileMeta, onFallbackType, onToast, revokeResultUrl, viewRef]
  );

  return {
    busy,
    result,
    generate,
    clearResult,
  };
}
