import { useEffect, useRef } from "react";
import "./bouquet-ending.css";

type BouquetEndingProps = {
  onRestart: () => void;
  message?: string;
};

type Glyph = {
  x: number;
  y: number;
  z: number;
  char: string;
  color: string;
  phase?: number;
};

const palettes = {
  leaf: ["#557b58", "#739364", "#a6aa72", "#456b50"],
  paper: ["#d6ceb8", "#b5ae9b", "#e5ddc9", "#928f7d"],
  ribbon: ["#bf7691", "#dc91aa", "#a95778"],
  flowers: [
    ["#f3e9d4", "#f7d46a", "#e8a74a"],
    ["#d55f73", "#ed8b9d", "#f0c4ae"],
    ["#8b6caa", "#c098c9", "#efc8d6"],
    ["#e5bd54", "#f2db8c", "#8f654e"],
    ["#db8351", "#f1ae73", "#ffe0a1"],
    ["#dc7992", "#f1a9b4", "#f5d5ca"],
    ["#a983c1", "#d2a9d5", "#f0d5e4"],
    ["#f0d678", "#f7e7a8", "#70564b"],
    ["#e16b70", "#f0a3a4", "#f4d6bd"],
    ["#f3e8d4", "#edc35c", "#8e5d47"],
  ],
};

function makeBouquet(): Glyph[] {
  const points: Glyph[] = [];
  const add = (x: number, y: number, z: number, char: string, color: string) => {
    points.push({ x, y, z, char, color });
  };

  const stems = [
    { x: 125, y: 112, z: -18 },
    { x: 230, y: 76, z: 24 },
    { x: 340, y: 58, z: -13 },
    { x: 445, y: 72, z: 22 },
    { x: 555, y: 115, z: -22 },
    { x: 180, y: 170, z: 30 },
    { x: 285, y: 158, z: -30 },
    { x: 395, y: 155, z: 30 },
    { x: 500, y: 176, z: -18 },
    { x: 350, y: 215, z: 2 },
  ];
  const tieY = 400;

  stems.forEach((flower, index) => {
    const palette = palettes.flowers[index];
    const tulip = index === 3 || index === 8;
    const stemX = 352 + (flower.x - 350) * 0.09;
    for (let step = 0; step <= 48; step++) {
      const t = step / 48;
      const x = flower.x + (stemX - flower.x) * t + Math.sin(t * 4 + index) * 10 * t;
      const y = flower.y + 22 + (tieY - flower.y - 22) * t;
      if (step % 2 === 0) add(x, y, flower.z * (1 - t), "|", palettes.leaf[index % palettes.leaf.length]);
    }

    // Leaves are laid along each stem, like small, slanted strokes of green.
    for (let leaf = 0; leaf < 2; leaf++) {
      const t = 0.47 + leaf * 0.19;
      const baseX = flower.x + (stemX - flower.x) * t;
      const baseY = flower.y + 22 + (tieY - flower.y - 22) * t;
      const side = ((index + leaf) % 2 ? 1 : -1);
      for (let n = 0; n < 8; n++) {
        const f = n / 7;
        add(baseX + side * f * 39, baseY - f * 17 + Math.sin(f * Math.PI) * 10, flower.z + f * 3,
          n % 2 ? "*" : "%", palettes.leaf[(index + leaf) % palettes.leaf.length]);
      }
    }

    const radius = tulip ? 31 : 37 + (index % 3) * 2;
    const petalCount = tulip ? 7 : [13, 8, 6, 7, 12, 9][index % 6];
    const rot = index * 2.12;
    // Petal silhouette sampled radially and filled with terminal-style glyphs.
    for (let ring = 0; ring < 5; ring++) {
      const r = radius * (0.38 + ring * 0.15);
      const count = Math.max(12, Math.round((r / radius) * 32));
      for (let p = 0; p < count; p++) {
        const angle = (p / count) * Math.PI * 2;
        const wave = tulip
          ? 0.78 + 0.22 * Math.cos(3 * angle)
          : 0.59 + 0.41 * Math.abs(Math.cos(petalCount * (angle + rot) / 2)) ** 0.75;
        if (r / radius > wave) continue;
        const x = flower.x + Math.cos(angle) * r * 1.1;
        const y = flower.y + Math.sin(angle) * r * 0.7;
        const color = palette[(ring + Math.floor((p / count) * 3)) % palette.length];
        add(x, y, flower.z + Math.cos(angle) * 5, ring % 2 ? "*" : "#", color);
      }
    }
    // Bright, slightly dimensional flower centers.
    for (let r = 0; r < 3; r++) {
      const count = r === 0 ? 1 : r * 7;
      for (let n = 0; n < count; n++) {
        const angle = (n / count) * Math.PI * 2;
        add(flower.x + Math.cos(angle) * r * 4.2, flower.y + Math.sin(angle) * r * 3,
          flower.z + 12, r === 0 ? "@" : "o", palette[2]);
      }
    }
  });

  // Gathered wrapping: gently flared paper cone, with fine crosshatched folds.
  for (let row = 0; row <= 19; row++) {
    const t = row / 19;
    const y = 315 + t * 124;
    const width = 30 + t * 91;
    const samples = Math.round(width / 7);
    for (let i = 0; i <= samples; i++) {
      const u = i / samples * 2 - 1;
      const x = 350 + u * width;
      const fold = Math.sin((u + t) * 14) * 0.5;
      add(x, y + Math.abs(u) * 8, u * 20, Math.abs(fold) > 0.32 ? ":" : "-",
        palettes.paper[(row + i + (Math.abs(u) > 0.85 ? 1 : 0)) % palettes.paper.length]);
    }
  }
  // Wrapped lower tip and a double band around the gathered neck.
  for (let row = 0; row < 9; row++) {
    const y = 435 + row * 5;
    const width = 31 - row * 2.8;
    for (let x = -width; x <= width; x += 7) {
      add(350 + x, y, x * 0.18, row % 2 ? "." : ":", palettes.paper[(row + 1) % palettes.paper.length]);
    }
  }
  for (let arc = 0; arc < 2; arc++) {
    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2;
      add(350 + Math.cos(angle) * 30, 396 + arc * 7, Math.sin(angle) * 17,
        i % 3 ? "=" : "+", palettes.ribbon[i % palettes.ribbon.length]);
    }
  }
  // Bow loops and trailing ends.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 34; i++) {
      const angle = (i / 34) * Math.PI * 2;
      add(350 + side * (17 + Math.cos(angle) * 28), 404 + Math.sin(angle) * 13,
        22 + Math.sin(angle) * 6, i % 3 ? "%" : "*", palettes.ribbon[i % 3]);
    }
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      add(350 + side * (16 + t * 14), 412 + t * 54, 24, i % 3 ? ":" : "=", palettes.ribbon[i % 3]);
    }
  }
  add(350, 400, 31, "@", "#edb7a8");

  return points;
}

const bouquet = makeBouquet();
const sparkles: Glyph[] = Array.from({ length: 32 }, (_, i) => {
  const angle = i * 2.399;
  const radius = 185 + ((i * 37) % 125);
  return {
    x: 350 + Math.cos(angle) * radius,
    y: 220 + Math.sin(angle) * radius * 0.78,
    z: Math.sin(angle * 2) * 38,
    char: ["·", "+", "*", "♥"][i % 4],
    color: i % 4 === 3 ? "#d889a2" : i % 2 ? "#e8d7b1" : "#f0e6d4",
    phase: i * 1.7,
  };
});

export default function BouquetEnding({ onRestart, message = "for you ♥" }: BouquetEndingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let startTime = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const draw = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = (now - startTime) / 1000;
      const angle = motionQuery.matches ? 0.16 : elapsed * 0.3;
      context.clearRect(0, 0, width, height);
      context.font = `600 ${Math.max(8, Math.min(12, width / 62))}px "DM Mono", monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      const sceneScale = Math.min(width / 720, height / 610);
      const centerX = width / 2;
      const centerY = height * 0.48;
      const tilt = 0.3;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const renderPoint = (point: Glyph, sparkle = false) => {
        const x = point.x - 350;
        const z = point.z || 0;
        const xr = x * ca - z * sa;
        const zr = x * sa + z * ca;
        const y = point.y - 245;
        const projectedY = y * ct - zr * st;
        const depth = y * st + zr * ct;
        const perspective = 4 / (4 - depth / 330);
        const px = centerX + xr * sceneScale * perspective;
        const py = centerY + projectedY * sceneScale * perspective;
        if (sparkle) {
          const pulse = Math.sin(elapsed * 2 + (point.phase || 0));
          if (pulse < -0.05) return;
          context.globalAlpha = 0.45 + pulse * 0.4;
        } else {
          context.globalAlpha = 0.68 + Math.min(0.32, (depth + 110) / 600);
        }
        context.fillStyle = point.color;
        context.fillText(point.char, px, py);
      };
      bouquet.forEach((point) => renderPoint(point));
      sparkles.forEach((point) => renderPoint(point, true));
      context.globalAlpha = 1;
      if (!motionQuery.matches) frame = window.requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    const onMotionChange = () => {
      window.cancelAnimationFrame(frame);
      startTime = 0;
      frame = window.requestAnimationFrame(draw);
    };
    motionQuery.addEventListener("change", onMotionChange);
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <section className="bouquet-ending" aria-labelledby="bouquet-ending-message">
      <div className="bouquet-ending__art">
        <canvas
          className="bouquet-ending__canvas"
          ref={canvasRef}
          aria-hidden="true"
        />
        <span className="bouquet-ending__sr-only">
          A colorful bouquet of flowers, gathered in paper and tied with a ribbon.
        </span>
      </div>
      <p className="bouquet-ending__message" id="bouquet-ending-message">{message}</p>
      <button className="bouquet-ending__restart" type="button" onClick={onRestart}>
        <span aria-hidden="true">↶</span>
        <span>Listen again</span>
      </button>
    </section>
  );
}
