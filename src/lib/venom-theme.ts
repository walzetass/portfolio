/**
 * Attaches a realistic viscous Venom symbiote liquid transition (gooey metaball SVG filter + glossy highlights)
 * to a theme toggle button.
 */
export function attachVenomThemeToggle(buttonId: string): void {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  let isAnimating = false;

  const ensureGooeyFilter = () => {
    if (document.getElementById("venom-gooey-svg")) return;
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.id = "venom-gooey-svg";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;width:0;height:0;pointer-events:none;opacity:0;";
    svg.innerHTML = `
      <defs>
        <filter id="venom-gooey-filter" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 32 -12"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  };

  btn.addEventListener("click", () => {
    if (isAnimating) return;

    const goingDark = !document.documentElement.classList.contains("dark");
    const applyTheme = () => {
      document.documentElement.classList.toggle("dark", goingDark);
      localStorage.setItem("theme", goingDark ? "dark" : "light");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme();
      return;
    }

    isAnimating = true;
    ensureGooeyFilter();

    const rect = btn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const maxR = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));

    const wrapper = document.createElement("div");
    wrapper.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;overflow:hidden;";

    // Base gooey viscous layer (fused via SVG feGaussianBlur + feColorMatrix)
    const gooCanvas = document.createElement("canvas");
    // Glossy specular highlight layer (unfiltered crisp wet reflections)
    const glossCanvas = document.createElement("canvas");

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const c of [gooCanvas, glossCanvas]) {
      c.width = W * dpr;
      c.height = H * dpr;
      c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
    }
    gooCanvas.style.filter = "url(#venom-gooey-filter)";

    wrapper.appendChild(gooCanvas);
    wrapper.appendChild(glossCanvas);
    document.body.appendChild(wrapper);

    const gCtx = gooCanvas.getContext("2d");
    const sCtx = glossCanvas.getContext("2d");
    if (!gCtx || !sCtx) {
      wrapper.remove();
      applyTheme();
      isAnimating = false;
      return;
    }
    gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const fluidBase = goingDark ? "#0B0C0B" : "#F7F7F4";
    const fluidDeep = goingDark ? "#181A18" : "#E7E7E1";
    const glossStroke = goingDark ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.85)";
    const rimShadow = goingDark ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.12)";

    interface Tendril {
      angle: number;
      freq: number;
      amp: number;
      phase: number;
      speed: number;
      thickness: number;
      subAngleOffset: number;
      subAt: number;
    }

    const tendrils: Tendril[] = Array.from({ length: 22 }, (_, i) => ({
      angle: (i / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.18,
      freq: 2.4 + Math.random() * 2.2,
      amp: 0.1 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      speed: 0.85 + Math.random() * 0.42,
      thickness: 34 + Math.random() * 28,
      subAngleOffset: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.25),
      subAt: 0.38 + Math.random() * 0.28,
    }));

    const metaballs = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2 + Math.random() * 0.3,
      distScale: 0.28 + Math.random() * 0.85,
      radius: 26 + Math.random() * 44,
      speed: 0.78 + Math.random() * 0.55,
      wobble: Math.random() * Math.PI * 2,
    }));

    const DURATION = 900;
    const start = performance.now();
    let switched = false;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const drawSmoothTendril = (
      ctx: CanvasRenderingContext2D,
      sx: number,
      sy: number,
      angle: number,
      length: number,
      baseW: number,
      freq: number,
      amp: number,
      phase: number,
      glossCtx?: CanvasRenderingContext2D
    ) => {
      const steps = 12;
      const spine: [number, number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const r = length * u;
        const a = angle + Math.sin(u * freq + phase) * amp * u;
        const x = sx + Math.cos(a) * r;
        const y = sy + Math.sin(a) * r;
        const halfW = baseW * Math.pow(1 - u, 1.15) * 0.5 + 4;
        spine.push([x, y, halfW]);
      }

      // Draw overlapping viscous circles along the spline -> fuses seamlessly under gooey filter
      for (let i = 0; i <= steps; i++) {
        const [x, y, r] = spine[i];
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (glossCtx) {
        glossCtx.beginPath();
        glossCtx.moveTo(spine[0][0] - 2, spine[0][1] - 2);
        for (let i = 1; i < steps - 1; i++) {
          const xc = (spine[i][0] + spine[i + 1][0]) / 2 - 2;
          const yc = (spine[i][1] + spine[i + 1][1]) / 2 - 2;
          glossCtx.quadraticCurveTo(spine[i][0] - 2, spine[i][1] - 2, xc, yc);
        }
        glossCtx.stroke();
      }
    };

    const frame = (now: number) => {
      const rawT = Math.min(1, (now - start) / DURATION);

      gCtx.clearRect(0, 0, W, H);
      sCtx.clearRect(0, 0, W, H);

      if (!switched && rawT >= 0.72) {
        switched = true;
        applyTheme();
      }

      if (rawT < 0.78) {
        const p = easeInOutCubic(Math.min(1, rawT / 0.72));

        // Rich radial gradient for viscous depth
        const grad = gCtx.createRadialGradient(ox, oy, 10, ox, oy, Math.max(80, maxR * p));
        grad.addColorStop(0, fluidDeep);
        grad.addColorStop(1, fluidBase);
        gCtx.fillStyle = grad;

        sCtx.strokeStyle = glossStroke;
        sCtx.lineWidth = 2.5;
        sCtx.lineCap = "round";

        // Central viscous pool
        const coreR = Math.max(16, maxR * 0.68 * Math.pow(p, 1.15));
        gCtx.beginPath();
        gCtx.arc(ox, oy, coreR, 0, Math.PI * 2);
        gCtx.fill();

        // Main & secondary branching tendrils
        for (const t of tendrils) {
          const len = maxR * 1.18 * p * t.speed;
          drawSmoothTendril(
            gCtx,
            ox,
            oy,
            t.angle,
            len,
            t.thickness * (0.7 + 0.6 * p),
            t.freq,
            t.amp,
            t.phase + rawT * 2.5,
            sCtx
          );

          if (p > t.subAt) {
            const subP = (p - t.subAt) / (1 - t.subAt);
            const bR = len * t.subAt;
            const bA = t.angle + Math.sin(t.subAt * t.freq + t.phase) * t.amp * t.subAt;
            drawSmoothTendril(
              gCtx,
              ox + Math.cos(bA) * bR,
              oy + Math.sin(bA) * bR,
              bA + t.subAngleOffset,
              len * 0.48 * subP,
              t.thickness * 0.55,
              t.freq * 1.2,
              t.amp * 1.1,
              t.phase + 1.4
            );
          }
        }

        // Viscous metaball droplets that stretch and fuse with the main liquid
        for (const m of metaballs) {
          const dist = maxR * m.distScale * p * m.speed;
          const mx = ox + Math.cos(m.angle + Math.sin(rawT * 5 + m.wobble) * 0.08) * dist;
          const my = oy + Math.sin(m.angle + Math.sin(rawT * 5 + m.wobble) * 0.08) * dist;
          const mr = m.radius * (0.45 + 0.85 * p);
          gCtx.beginPath();
          gCtx.arc(mx, my, mr, 0, Math.PI * 2);
          gCtx.fill();

          // Wet specular arc on larger droplets
          if (mr > 24 && p > 0.2) {
            sCtx.strokeStyle = glossStroke;
            sCtx.lineWidth = 2;
            sCtx.beginPath();
            sCtx.arc(mx, my, mr * 0.65, -2.4, -1.1);
            sCtx.stroke();
          }
        }

        // Subtle dark rim around core for 3D thickness
        sCtx.strokeStyle = rimShadow;
        sCtx.lineWidth = 4;
        sCtx.beginPath();
        sCtx.arc(ox, oy, coreR * 0.96, 0.3, 2.2);
        sCtx.stroke();

        // Final seamless engulfing surge
        if (p > 0.68) {
          const fillP = (p - 0.68) / 0.32;
          gCtx.beginPath();
          gCtx.arc(ox, oy, maxR * 1.25 * fillP, 0, Math.PI * 2);
          gCtx.fill();
        }
      } else {
        // Smooth dissolve revealing the new live theme
        const fade = 1 - (rawT - 0.78) / 0.22;
        wrapper.style.opacity = String(Math.max(0, fade));
      }

      if (rawT < 1) {
        requestAnimationFrame(frame);
      } else {
        wrapper.remove();
        isAnimating = false;
      }
    };

    requestAnimationFrame(frame);
  });
}
