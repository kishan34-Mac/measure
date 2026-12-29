function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate a synthetic 1600x1200 test image (gradient + colorful circles + white face-like circle)
 * and return it as a Blob/File for ?demo=1 testing.
 */
export function createDemoFile() {
  return new Promise((resolve) => {
    const width = 1600;
    const height = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#1c3b70");
    grad.addColorStop(0.5, "#3b768c");
    grad.addColorStop(1, "#a7d459");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const rand = createRng(42);
    const palette = [
      "#ff6b6b",
      "#ffd166",
      "#06d6a0",
      "#118ab2",
      "#ef476f",
      "#f78c6b",
      "#8338ec",
      "#3a86ff",
      "#ffffff",
      "#1d3557",
    ];

    // Dense high-frequency colorful circles so JPEG 98% at 200x230 lands ~34 KB
    for (let i = 0; i < 650; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 10 + rand() * 56;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.globalAlpha = 0.25 + rand() * 0.55;
      ctx.fill();
      if (i % 3 === 0) {
        ctx.lineWidth = 2 + rand() * 4;
        ctx.strokeStyle = "#10203a";
        ctx.globalAlpha = 0.35;
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;

    // White face-like circle in the center
    const cx = width / 2;
    const cy = height / 2 - 20;
    ctx.beginPath();
    ctx.arc(cx, cy, 220, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#18213a";
    ctx.stroke();

    // Eyes and smile for orientation & crop/pad verification
    ctx.fillStyle = "#18213a";
    ctx.beginPath();
    ctx.arc(cx - 72, cy - 36, 20, 0, Math.PI * 2);
    ctx.arc(cx + 72, cy - 36, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy + 28, 86, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#18213a";
    ctx.stroke();

    // Shoulders arc
    ctx.beginPath();
    ctx.arc(cx, cy + 440, 290, Math.PI * 1.12, Math.PI * 1.88);
    ctx.fillStyle = "#2b4570";
    ctx.fill();

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        try {
          const file = new File([blob], "demo-photo.png", { type: "image/png" });
          resolve(file);
        } catch {
          blob.name = "demo-photo.png";
          resolve(blob);
        }
      },
      "image/png"
    );
  });
}
