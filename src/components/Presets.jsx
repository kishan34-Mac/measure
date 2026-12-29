import { PRESETS } from "../data/presets.js";

export function Presets({ activePresetIndex, onSelectPreset }) {
  return (
    <div className="presets-list" role="group" aria-label="Preset sizes">
      {PRESETS.map((preset, idx) => {
        const isActive = activePresetIndex === idx;
        return (
          <button
            key={preset.name}
            type="button"
            className={`pill-btn mono${isActive ? " is-selected" : ""}`}
            aria-pressed={isActive}
            onClick={() => onSelectPreset(idx)}
          >
            {preset.name}
          </button>
        );
      })}
    </div>
  );
}
