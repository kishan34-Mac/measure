import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DropZone } from "./components/DropZone.jsx";
import { Faq } from "./components/Faq.jsx";
import { Header } from "./components/Header.jsx";
import { Hero } from "./components/Hero.jsx";
import { ResultCard } from "./components/ResultCard.jsx";
import { SpecForm } from "./components/SpecForm.jsx";
import { Stage } from "./components/Stage.jsx";
import { StageControls } from "./components/StageControls.jsx";
import { Toast } from "./components/Toast.jsx";
import { DEFAULT_SPEC, PRESETS } from "./data/presets.js";
import { STRINGS } from "./data/strings.js";
import { useGenerate } from "./hooks/useGenerate.js";
import { useImageView } from "./hooks/useImageView.js";
import { createDemoFile } from "./lib/demo.js";

const VALID_FORMATS = new Set(["image/jpeg", "image/webp", "image/png"]);
const VALID_FITS = new Set(["crop", "pad"]);

function parseInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const demo = params.get("demo") === "1";
  const autoRun = params.get("run") === "1";

  const spec = { ...DEFAULT_SPEC };
  let overriddenDims = false;

  const wParam = params.get("w");
  if (wParam !== null && wParam !== "") {
    const val = parseInt(wParam, 10);
    if (!Number.isNaN(val)) {
      spec.w = val;
      overriddenDims = true;
    }
  }

  const hParam = params.get("h");
  if (hParam !== null && hParam !== "") {
    const val = parseInt(hParam, 10);
    if (!Number.isNaN(val)) {
      spec.h = val;
      overriddenDims = true;
    }
  }

  const minParam = params.get("min");
  if (minParam !== null && minParam !== "") {
    const val = parseInt(minParam, 10);
    if (!Number.isNaN(val)) {
      spec.minKB = val;
      overriddenDims = true;
    }
  }

  const maxParam = params.get("max");
  if (maxParam !== null && maxParam !== "") {
    const val = parseInt(maxParam, 10);
    if (!Number.isNaN(val)) {
      spec.maxKB = val;
      overriddenDims = true;
    }
  }

  const fmtParam = params.get("fmt");
  if (fmtParam && VALID_FORMATS.has(fmtParam)) {
    spec.type = fmtParam;
  }

  const fitParam = params.get("fit");
  if (fitParam && VALID_FITS.has(fitParam)) {
    spec.fit = fitParam;
  }

  return {
    demo,
    autoRun,
    initialSpec: spec,
    initialPresetIndex: overriddenDims ? -1 : 0,
  };
}

function isSpecValid(spec) {
  return (
    Number.isInteger(spec.w) &&
    Number.isInteger(spec.h) &&
    Number.isInteger(spec.maxKB) &&
    Number.isInteger(spec.minKB) &&
    spec.w >= 16 &&
    spec.w <= 6000 &&
    spec.h >= 16 &&
    spec.h <= 6000 &&
    spec.minKB >= 0 &&
    spec.maxKB >= 5
  );
}

export default function App() {
  const boot = useMemo(() => parseInitialParams(), []);
  const isDemoRef = useRef(boot.demo);
  const fileInputRef = useRef(null);

  const [spec, setSpec] = useState(boot.initialSpec);
  const [activePresetIndex, setActivePresetIndex] = useState(
    boot.initialPresetIndex
  );
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMsg("");
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const clearResultRef = useRef(() => {});

  const handleBeforeImageChange = useCallback(() => {
    clearResultRef.current();
  }, []);

  const {
    stageCanvasRef,
    stageWrapRef,
    viewRef,
    fileMeta,
    hasImage,
    scaleUi,
    loadFile,
    setZoom,
    zoomBy,
    panBy,
    rotateBy,
    resetView,
  } = useImageView({
    spec,
    onToast: showToast,
    onBeforeImageChange: handleBeforeImageChange,
  });

  const handleFallbackType = useCallback((nextType) => {
    setSpec((prev) => ({ ...prev, type: nextType }));
  }, []);

  const { busy, result, generate, clearResult } = useGenerate({
    viewRef,
    fileMeta,
    onToast: showToast,
    onFallbackType: handleFallbackType,
  });

  useEffect(() => {
    clearResultRef.current = clearResult;
  }, [clearResult]);

  const specValid = isSpecValid(spec);
  const canGenerate = hasImage && specValid && !busy;

  const handleSelectPreset = useCallback(
    (idx) => {
      const p = PRESETS[idx];
      if (!p) return;
      clearResult();
      setActivePresetIndex(idx);
      setSpec((prev) => ({
        ...prev,
        w: p.w,
        h: p.h,
        minKB: p.min,
        maxKB: p.max,
      }));
    },
    [clearResult]
  );

  const handleChangeField = useCallback(
    (field, value, clearsPreset) => {
      clearResult();
      if (clearsPreset) {
        setActivePresetIndex(-1);
      }
      setSpec((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    [clearResult]
  );

  const handleGenerate = useCallback(() => {
    if (!hasImage || !specValid || busy) return;
    generate(spec, { skipScroll: isDemoRef.current });
  }, [busy, generate, hasImage, spec, specValid]);

  const handleAnotherFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Clipboard paste support on window
  useEffect(() => {
    const onPaste = (e) => {
      try {
        const dt = e.clipboardData;
        if (!dt) return;

        const items = dt.items ? Array.from(dt.items) : [];
        const imgItem = items.find(
          (item) => item.kind === "file" && item.type.startsWith("image/")
        );
        if (imgItem) {
          const file = imgItem.getAsFile();
          if (file) {
            e.preventDefault();
            loadFile(file);
            return;
          }
        }

        const files = dt.files ? Array.from(dt.files) : [];
        if (files.length > 0) {
          e.preventDefault();
          loadFile(files[0]);
        }
      } catch {
        // Ignore unsupported clipboard implementations safely
      }
    };

    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("paste", onPaste);
    };
  }, [loadFile]);

  // ?demo=1 and &run=1 bootstrap
  const demoBootedRef = useRef(false);
  useEffect(() => {
    if (!boot.demo || demoBootedRef.current) return;
    demoBootedRef.current = true;

    let cancelled = false;
    (async () => {
      const demoFile = await createDemoFile();
      if (cancelled || !demoFile) return;
      const loaded = await loadFile(demoFile);
      if (cancelled || !loaded) return;
      if (boot.autoRun && isSpecValid(boot.initialSpec)) {
        await generate(boot.initialSpec, { skipScroll: true });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [boot, generate, loadFile]);

  return (
    <>
      <div className="bg-glow" aria-hidden="true" />
      <div className="app-shell">
        <Header />

        <main>
          <Hero />

          <div className="workspace-grid">
            <div className="col-left">
              <DropZone
                inputRef={fileInputRef}
                fileMeta={fileMeta}
                onFileSelected={loadFile}
              />

              <SpecForm
                spec={spec}
                activePresetIndex={activePresetIndex}
                onSelectPreset={handleSelectPreset}
                onChangeField={handleChangeField}
              />
            </div>

            <div className="col-right">
              <section className="card" aria-labelledby="card3-title">
                <h2 id="card3-title" className="card-title hi">
                  <span className="step-badge mono" aria-hidden="true">
                    3
                  </span>
                  <span>{STRINGS.card3Title}</span>
                </h2>

                <Stage
                  stageWrapRef={stageWrapRef}
                  stageCanvasRef={stageCanvasRef}
                  spec={spec}
                  hasImage={hasImage}
                  onPanBy={panBy}
                  onZoomBy={zoomBy}
                />

                <StageControls
                  hasImage={hasImage}
                  scaleUi={scaleUi}
                  onRotateLeft={() => rotateBy(-90)}
                  onRotateRight={() => rotateBy(90)}
                  onZoomChange={setZoom}
                  onReset={resetView}
                />

                <p className="stage-hint hi">{STRINGS.stageHint}</p>

                <button
                  type="button"
                  className="btn btn-primary btn-full hi"
                  disabled={!canGenerate}
                  onClick={handleGenerate}
                >
                  {busy ? STRINGS.generateBusyBtn : STRINGS.generateBtn}
                </button>
              </section>

              <div aria-live="polite">
                <ResultCard
                  result={result}
                  onAnotherFile={handleAnotherFile}
                />
              </div>
            </div>
          </div>

          <Faq />
        </main>

        <footer className="site-footer">
          <p className="footer-note hi">{STRINGS.footerNote}</p>
          <span className="footer-ver mono">{STRINGS.footerVersion}</span>
        </footer>
      </div>

      <Toast message={toastMsg} />
    </>
  );
}
