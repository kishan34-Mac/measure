import { useState } from "react";
import { STRINGS } from "../data/strings.js";
import { fmtKB } from "../lib/format.js";

export function DropZone({ inputRef, fileMeta, onFileSelected }) {
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => {
    if (files && files.length > 0) {
      onFileSelected(files[0]);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragging) setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    handleFiles(e.dataTransfer?.files);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <section className="card" aria-labelledby="card1-title">
      <h2 id="card1-title" className="card-title hi">
        <span className="step-badge mono" aria-hidden="true">
          1
        </span>
        <span>{STRINGS.card1Title}</span>
      </h2>

      <input
        ref={inputRef}
        id="file"
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <label
        htmlFor="file"
        tabIndex={0}
        className={`dropzone hi${dragging ? " is-drag" : ""}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
      >
        <span className="dropzone-title">{STRINGS.dropTitle}</span>
        <span className="dropzone-sub">{STRINGS.dropSub}</span>
      </label>

      {fileMeta && (
        <p className="file-info mono" aria-live="polite">
          {`${fileMeta.name} · ${fileMeta.w}×${fileMeta.h}px · ${fmtKB(fileMeta.size)}`}
        </p>
      )}
    </section>
  );
}
