import { useCallback, useEffect, useRef, useState } from "react";
import { STRINGS } from "../data/strings.js";
import { clampOffsets, layout, naturalDims, paint } from "../lib/canvas.js";

const MAX_FILE_BYTES = 40 * 1024 * 1024;

export function useImageView({ spec, onToast, onBeforeImageChange }) {
  const stageCanvasRef = useRef(null);
  const stageWrapRef = useRef(null);
  const specRef = useRef(spec);

  useEffect(() => {
    specRef.current = spec;
  }, [spec]);

  const viewRef = useRef({
    img: null,
    rot: 0,
    scale: 1,
    ox: 0,
    oy: 0,
  });

  const prevObjectUrlRef = useRef(null);
  const prevBitmapRef = useRef(null);
  const loadSeqRef = useRef(0);

  const [fileMeta, setFileMeta] = useState(null);
  const [scaleUi, setScaleUi] = useState(1);
  const [stageSize, setStageSize] = useState({ displayW: 200, displayH: 230 });

  const redraw = useCallback(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paint(ctx, canvas.width, canvas.height, specRef.current, viewRef.current);
  }, []);

  const relayoutAndRedraw = useCallback(() => {
    const canvas = stageCanvasRef.current;
    const wrap = stageWrapRef.current;
    if (!canvas) return;
    const availW = wrap ? wrap.clientWidth : 520;
    const dims = layout(specRef.current.w, specRef.current.h, availW);
    if (canvas.width !== dims.backingW || canvas.height !== dims.backingH) {
      canvas.width = dims.backingW;
      canvas.height = dims.backingH;
    }
    canvas.style.width = `${dims.displayW}px`;
    canvas.style.height = `${dims.displayH}px`;
    setStageSize((prev) =>
      prev.displayW === dims.displayW && prev.displayH === dims.displayH
        ? prev
        : { displayW: dims.displayW, displayH: dims.displayH }
    );
    redraw();
  }, [redraw]);

  // Reset scale/offsets when target dimensions or fit mode change
  const prevDimsRef = useRef({ w: spec.w, h: spec.h, fit: spec.fit });
  useEffect(() => {
    const prev = prevDimsRef.current;
    if (prev.w !== spec.w || prev.h !== spec.h || prev.fit !== spec.fit) {
      prevDimsRef.current = { w: spec.w, h: spec.h, fit: spec.fit };
      viewRef.current.scale = 1;
      viewRef.current.ox = 0;
      viewRef.current.oy = 0;
      setScaleUi(1);
    }
    relayoutAndRedraw();
  }, [spec.w, spec.h, spec.fit, relayoutAndRedraw]);

  useEffect(() => {
    const onResize = () => relayoutAndRedraw();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [relayoutAndRedraw]);

  const cleanupResources = useCallback(() => {
    if (prevObjectUrlRef.current) {
      URL.revokeObjectURL(prevObjectUrlRef.current);
      prevObjectUrlRef.current = null;
    }
    if (prevBitmapRef.current && typeof prevBitmapRef.current.close === "function") {
      try {
        prevBitmapRef.current.close();
      } catch {
        // ignore already closed bitmap
      }
      prevBitmapRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  const applyLoadedImage = useCallback(
    (img, file, { objectUrl = null, bitmap = null } = {}) => {
      cleanupResources();
      prevObjectUrlRef.current = objectUrl;
      prevBitmapRef.current = bitmap;

      viewRef.current = {
        img,
        rot: 0,
        scale: 1,
        ox: 0,
        oy: 0,
      };
      setScaleUi(1);

      const { width, height } = naturalDims(img);
      setFileMeta({
        name: file.name || "image.png",
        w: width,
        h: height,
        size: file.size || 0,
      });

      if (onBeforeImageChange) {
        onBeforeImageChange();
      }
      relayoutAndRedraw();
    },
    [cleanupResources, onBeforeImageChange, relayoutAndRedraw]
  );

  const loadFile = useCallback(
    async (file) => {
      if (!file) return false;
      if (!file.type || !file.type.startsWith("image/")) {
        onToast(STRINGS.toasts.notImage);
        return false;
      }
      if (file.size > MAX_FILE_BYTES) {
        onToast(STRINGS.toasts.tooLarge);
        return false;
      }

      const seq = ++loadSeqRef.current;

      // Prefer EXIF-aware createImageBitmap when available, fallback to <img>
      if (typeof createImageBitmap === "function") {
        try {
          const bitmap = await createImageBitmap(file, {
            imageOrientation: "from-image",
          });
          if (seq !== loadSeqRef.current) {
            if (typeof bitmap.close === "function") bitmap.close();
            return false;
          }
          applyLoadedImage(bitmap, file, { bitmap });
          return true;
        } catch {
          // Fall back to HTMLImageElement below
        }
      }

      return new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          if (seq !== loadSeqRef.current) {
            URL.revokeObjectURL(objectUrl);
            resolve(false);
            return;
          }
          applyLoadedImage(img, file, { objectUrl });
          resolve(true);
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          if (seq === loadSeqRef.current) {
            onToast(STRINGS.toasts.decodeError);
          }
          resolve(false);
        };
        img.src = objectUrl;
      });
    },
    [applyLoadedImage, onToast]
  );

  const setZoom = useCallback(
    (nextScale) => {
      const clamped = Math.max(1, Math.min(4, Number(nextScale) || 1));
      viewRef.current.scale = clamped;
      clampOffsets(viewRef.current, specRef.current);
      setScaleUi(clamped);
      redraw();
    },
    [redraw]
  );

  const zoomBy = useCallback(
    (factor) => {
      if (!viewRef.current.img) return;
      setZoom(viewRef.current.scale * factor);
    },
    [setZoom]
  );

  const panBy = useCallback(
    (dxTarget, dyTarget) => {
      if (!viewRef.current.img) return;
      viewRef.current.ox += dxTarget;
      viewRef.current.oy += dyTarget;
      clampOffsets(viewRef.current, specRef.current);
      redraw();
    },
    [redraw]
  );

  const rotateBy = useCallback(
    (deltaDeg) => {
      if (!viewRef.current.img) return;
      viewRef.current.rot = (((viewRef.current.rot + deltaDeg) % 360) + 360) % 360;
      viewRef.current.scale = 1;
      viewRef.current.ox = 0;
      viewRef.current.oy = 0;
      setScaleUi(1);
      redraw();
    },
    [redraw]
  );

  const resetView = useCallback(() => {
    if (!viewRef.current.img) return;
    viewRef.current.scale = 1;
    viewRef.current.ox = 0;
    viewRef.current.oy = 0;
    setScaleUi(1);
    redraw();
  }, [redraw]);

  return {
    stageCanvasRef,
    stageWrapRef,
    viewRef,
    fileMeta,
    hasImage: Boolean(fileMeta),
    scaleUi,
    stageSize,
    loadFile,
    setZoom,
    zoomBy,
    panBy,
    rotateBy,
    resetView,
    redraw,
    relayoutAndRedraw,
  };
}
