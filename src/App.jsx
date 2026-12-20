
import { useEffect, useRef } from "react";
import "./index.css";

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    img.src = "/anu.png";

    let particles = [];
    let frame;
    let startTime = 0;
    let cancelled = false;

    const mouse = {
      x: -1000,
      y: -1000,
      radius: 140,
      strength: 65
    };

    function handleMouseMove(e) {
      const rect = canvas.getBoundingClientRect();

      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }

    function handleMouseLeave() {
      mouse.x = -1000;
      mouse.y = -1000;
    }

    function setup() {
      const W = window.innerWidth;
      const H = window.innerHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      canvas.width = W * dpr;
      canvas.height = H * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const temp = document.createElement("canvas");
      temp.width = W;
      temp.height = H;

      const tc = temp.getContext("2d", {
        willReadFrequently: true
      });

      // Image size adjustment
const imageScale = 0.65; // Change image size here

const scale = Math.max(
  W / img.width,
  H / img.height
) * imageScale;

const iw = img.width * scale;
const ih = img.height * scale;

// Image position adjustment
const imageX = (W - iw) / 2;
const imageY = (H - ih) / 2;

tc.drawImage(
  img,
  imageX,
  imageY,
  iw,
  ih
);

      const pixels = tc.getImageData(
        0, 0, W, H
      ).data;

      particles = [];

      const gap = W < 600 ? 3 : 4;

      for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
          const i = (y * W + x) * 4;

          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          const alpha = pixels[i + 3];

          // Transparent background ignored
          if (alpha < 100) continue;

          const brightness = (r + g + b) / 3;

          if (brightness < 22) continue;

          const distance = Math.hypot(
            x - W / 2,
            y - H / 2
          );

          particles.push({
            x: W / 2 + (Math.random() - 0.5) * 100,
            y: H / 2 + (Math.random() - 0.5) * 100,

            tx: x,
            ty: y,

            color: `rgb(${r},${g},${b})`,
            size: gap * 0.50,

            delay:
              (distance / Math.hypot(W, H)) * 1.5,

            vx: 0,
            vy: 0,

            phase: Math.random() * Math.PI * 2
          });
        }
      }

      startTime = 0;
    }

    function animate(time) {
      if (cancelled) return;

      if (!startTime) startTime = time;

      const elapsed = (time - startTime) / 1000;

      const W = window.innerWidth;
      const H = window.innerHeight;

      ctx.clearRect(0, 0, W, H);

      particles.forEach(p => {

        // Initial particle formation
        const progress = Math.max(
          0,
          Math.min(1, (elapsed - p.delay) / 3.5)
        );

        const ease = 1 - Math.pow(1 - progress, 3);

        const baseX = p.x + (p.tx - p.x) * ease;
        const baseY = p.y + (p.ty - p.y) * ease;

        // Mouse interaction
        const dx = baseX - mouse.x;
        const dy = baseY - mouse.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        let targetVX = 0;
        let targetVY = 0;

        if (distance < mouse.radius && distance > 0) {
          const force =
            (1 - distance / mouse.radius) *
            mouse.strength;

          targetVX = (dx / distance) * force;
          targetVY = (dy / distance) * force;
        }

        // Smooth movement and return
        p.vx += (targetVX - p.vx) * 0.12;
        p.vy += (targetVY - p.vy) * 0.12;

        p.vx *= 0.90;
        p.vy *= 0.90;

        const x = baseX + p.vx;
        const y = baseY + p.vy;

        // Particle shimmer
        const shimmer =
          0.78 +
          Math.sin(
            time * 0.003 + p.phase
          ) * 0.22;

        ctx.globalAlpha = shimmer;

        ctx.fillStyle = p.color;

        ctx.shadowBlur = 5;
        ctx.shadowColor = "#ffd8f0";

        // Tiny horizontal light particles
        ctx.fillRect(
          x,
          y,
          p.size * 1.8,
          p.size * 0.65
        );
      });

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      frame = requestAnimationFrame(animate);
    }

    // Mouse and touch interaction
    canvas.addEventListener(
      "pointermove",
      handleMouseMove
    );

    canvas.addEventListener(
      "pointerleave",
      handleMouseLeave
    );

    img.onload = () => {
      if (cancelled) return;

      setup();
      frame = requestAnimationFrame(animate);
    };

    function handleResize() {
      if (img.complete && img.naturalWidth) {
        setup();
      }
    }

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      cancelled = true;

      cancelAnimationFrame(frame);

      canvas.removeEventListener(
        "pointermove",
        handleMouseMove
      );

      canvas.removeEventListener(
        "pointerleave",
        handleMouseLeave
      );

      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  return (
    <main className="love-page">

      <canvas
        ref={canvasRef}
        className="particle-screen"
      />

      <div className="left-overlay"></div>

      <div className="name-area">
        <span>✦ FOREVER ✦</span>

        <h1>Adv. ANU💗</h1>

        <div className="underline"></div>

        <p>♡</p>
      </div>

    </main>
  );
}
