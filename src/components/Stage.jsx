import { useEffect, useRef, useState } from "react";
import { STRINGS } from "../data/strings.js";

export function Stage({
  stageWrapRef,
  stageCanvasRef,
  spec,
  hasImage,
  onPanBy,
  onZoomBy,
}) {
  const [grabbing, setGrabbing] = useState(false);
  const dragRef = useRef({ active: false, pointerId: null, x: 0, y: 0 });

  useEffect(() => {
    const canvas = stageCanvasRef.current;
    if (!canvas) return;
    const handleWheel = (e) => {
      if (!hasImage) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.06 : 1 / 1.06;
      onZoomBy(factor);
    };
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [hasImage, onZoomBy, stageCanvasRef]);

  const handlePointerDown = (e) => {
    if (!hasImage) return;
    e.preventDefault();
    e.currentTarget.focus();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if synthetic pointer
    }
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    };
    setGrabbing(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;
    const canvas = stageCanvasRef.current;
    if (!canvas || !canvas.clientWidth) return;

    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;

    const ratio = spec.w / canvas.clientWidth;
    onPanBy(dx * ratio, dy * ratio);
  };

  const endDrag = (e) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      dragRef.current.pointerId = null;
      setGrabbing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (!hasImage) return;
    const step = e.shiftKey ? 20 : 6;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onPanBy(-step, 0);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onPanBy(step, 0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      onPanBy(0, -step);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      onPanBy(0, step);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      onZoomBy(1.08);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      onZoomBy(1 / 1.08);
    }
  };

  return (
    <div ref={stageWrapRef} className="stage-wrap">
      <div className="stage-frame">
        <canvas
          ref={stageCanvasRef}
          tabIndex={0}
          aria-label="Image crop and position stage. Use arrow keys to pan and plus or minus to zoom."
          className={`stage-canvas${hasImage ? " is-ready" : ""}${grabbing ? " is-grabbing" : ""}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
        />
        {!hasImage && (
          <div className="stage-empty hi" aria-hidden="true">
            {STRINGS.stageEmptyHint}
          </div>
        )}
      </div>
    </div>
  );
}
