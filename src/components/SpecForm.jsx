import { STRINGS } from "../data/strings.js";
import { Presets } from "./Presets.jsx";

export function SpecForm({
  spec,
  activePresetIndex,
  onSelectPreset,
  onChangeField,
}) {
  const handleNumberChange = (field) => (e) => {
    const raw = e.target.value;
    if (raw === "") {
      onChangeField(field, "", true);
      return;
    }
    const parsed = parseInt(raw, 10);
    onChangeField(field, Number.isNaN(parsed) ? "" : parsed, true);
  };

  return (
    <section className="card" aria-labelledby="card2-title">
      <h2 id="card2-title" className="card-title hi">
        <span className="step-badge mono" aria-hidden="true">
          2
        </span>
        <span>{STRINGS.card2Title}</span>
      </h2>

      <Presets
        activePresetIndex={activePresetIndex}
        onSelectPreset={onSelectPreset}
      />

      <p className="preset-note hi">{STRINGS.presetNote}</p>

      <div className="fields-grid">
        <div className="field">
          <label htmlFor="spec-w" className="field-label hi">
            {STRINGS.labelW}
          </label>
          <div className="input-wrap">
            <input
              id="spec-w"
              type="number"
              inputMode="numeric"
              min={16}
              max={6000}
              step={1}
              className="input mono"
              value={spec.w}
              onChange={handleNumberChange("w")}
            />
            <span className="input-unit mono" aria-hidden="true">
              {STRINGS.unitPx}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="spec-h" className="field-label hi">
            {STRINGS.labelH}
          </label>
          <div className="input-wrap">
            <input
              id="spec-h"
              type="number"
              inputMode="numeric"
              min={16}
              max={6000}
              step={1}
              className="input mono"
              value={spec.h}
              onChange={handleNumberChange("h")}
            />
            <span className="input-unit mono" aria-hidden="true">
              {STRINGS.unitPx}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="spec-min" className="field-label hi">
            {STRINGS.labelMinKB}
          </label>
          <div className="input-wrap">
            <input
              id="spec-min"
              type="number"
              inputMode="numeric"
              min={0}
              max={50000}
              step={1}
              className="input mono"
              value={spec.minKB}
              onChange={handleNumberChange("minKB")}
            />
            <span className="input-unit mono" aria-hidden="true">
              {STRINGS.unitKB}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="spec-max" className="field-label hi">
            {STRINGS.labelMaxKB}
          </label>
          <div className="input-wrap">
            <input
              id="spec-max"
              type="number"
              inputMode="numeric"
              min={5}
              max={50000}
              step={1}
              className="input mono"
              value={spec.maxKB}
              onChange={handleNumberChange("maxKB")}
            />
            <span className="input-unit mono" aria-hidden="true">
              {STRINGS.unitKB}
            </span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="spec-format" className="field-label hi">
            {STRINGS.labelFormat}
          </label>
          <select
            id="spec-format"
            className="select hi"
            value={spec.type}
            onChange={(e) => onChangeField("type", e.target.value, false)}
          >
            {STRINGS.formatOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="spec-fit" className="field-label hi">
            {STRINGS.labelFit}
          </label>
          <select
            id="spec-fit"
            className="select hi"
            value={spec.fit}
            onChange={(e) => onChangeField("fit", e.target.value, false)}
          >
            {STRINGS.fitOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
