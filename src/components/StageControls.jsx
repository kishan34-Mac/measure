import { STRINGS } from "../data/strings.js";

export function StageControls({
  hasImage,
  scaleUi,
  onRotateLeft,
  onRotateRight,
  onZoomChange,
  onReset,
}) {
  return (
    <div className="stage-controls">
      <button
        type="button"
        className="pill-btn"
        disabled={!hasImage}
        onClick={onRotateLeft}
        aria-label="Rotate 90 degrees left"
      >
        {STRINGS.rotateLeft}
      </button>

      <label className="zoom-control" aria-label="Zoom">
        <span className="sr-only">Zoom</span>
        <input
          type="range"
          min={1}
          max={4}
          step={0.01}
          value={scaleUi}
          disabled={!hasImage}
          onChange={(e) => onZoomChange(parseFloat(e.target.value))}
          className="zoom-slider"
        />
        <span className="zoom-readout mono">{scaleUi.toFixed(2)}×</span>
      </label>

      <button
        type="button"
        className="pill-btn"
        disabled={!hasImage}
        onClick={onRotateRight}
        aria-label="Rotate 90 degrees right"
      >
        {STRINGS.rotateRight}
      </button>

      <button
        type="button"
        className="pill-btn"
        disabled={!hasImage}
        onClick={onReset}
      >
        {STRINGS.resetBtn}
      </button>
    </div>
  );
}
