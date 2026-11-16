/**
 * Attaches a non-blocking Venom symbiote tendril View Transition to a theme toggle button.
 * Reveals the live new theme directly inside creeping organic tendrils without covering content.
 */
export function attachVenomThemeToggle(buttonId: string): void {
  const btn = document.getElementById(buttonId);
  if (!btn) return;

  let isAnimating = false;

  const ensureClipSvg = (): SVGClipPathElement => {
    const existing = document.getElementById("venom-reveal-clip");
    if (existing instanceof SVGClipPathElement) return existing;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.id = "venom-clip-svg";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText =
      "position:fixed;inset:0;width:0;height:0;pointer-events:none;overflow:visible;";

    const defs = document.createElementNS(svgNS, "defs");
    const clipPath = document.createElementNS(svgNS, "clipPath");
    clipPath.id = "venom-reveal-clip";
    clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");

    defs.appendChild(clipPath);
    svg.appendChild(defs);
    document.body.appendChild(svg);
    return clipPath;
  };

  btn.addEventListener("click", () => {
    if (isAnimating) return;

    const applyTheme = () => {
      const isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (
      !doc.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      applyTheme();
      return;
    }

    isAnimating = true;
    const clipPath = ensureClipSvg();
    const svgNS = "http://www.w3.org/2000/svg";

    const rect = btn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const maxR = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));

    // Build organic tendril circles + droplets inside <clipPath>
    clipPath.innerHTML = "";

    const coreCircle = document.createElementNS(svgNS, "circle");
    coreCircle.setAttribute("cx", String(ox));
    coreCircle.setAttribute("cy", String(oy));
    coreCircle.setAttribute("r", "0");
    clipPath.appendChild(coreCircle);

    interface TendrilSpec {
      angle: number;
      freq: number;
      amp: number;
      phase: number;
      speed: number;
      baseW: number;
      dots: SVGCircleElement[];
    }

    const TENDRILS = 20;
    const DOTS_PER_TENDRIL = 9;
    const tendrils: TendrilSpec[] = Array.from({ length: TENDRILS }, (_, i) => {
      const dots = Array.from({ length: DOTS_PER_TENDRIL }, () => {
        const c = document.createElementNS(svgNS, "circle");
        c.setAttribute("r", "0");
        clipPath.appendChild(c);
        return c;
      });
      return {
        angle: (i / TENDRILS) * Math.PI * 2 + (Math.random() - 0.5) * 0.22,
        freq: 2.2 + Math.random() * 2.2,
        amp: 0.1 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        speed: 0.85 + Math.random() * 0.4,
        baseW: 30 + Math.random() * 28,
        dots,
      };
    });

    interface DropletSpec {
      angle: number;
      distScale: number;
      maxRadius: number;
      speed: number;
      el: SVGCircleElement;
    }

    const droplets: DropletSpec[] = Array.from({ length: 22 }, (_, i) => {
      const el = document.createElementNS(svgNS, "circle");
      el.setAttribute("r", "0");
      clipPath.appendChild(el);
      return {
        angle: (i / 22) * Math.PI * 2 + Math.random() * 0.3,
        distScale: 0.3 + Math.random() * 0.82,
        maxRadius: 24 + Math.random() * 44,
        speed: 0.8 + Math.random() * 0.5,
        el,
      };
    });

    const DURATION = 760;
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    document.documentElement.classList.add("venom-transitioning");
    const transition = doc.startViewTransition(applyTheme);

    transition.ready.then(() => {
      // Keep the View Transition pseudo-element alive for DURATION without hiding content
      const anim = document.documentElement.animate(
        { opacity: [0.999, 1] },
        {
          duration: DURATION,
          easing: "linear",
          pseudoElement: "::view-transition-new(root)",
        }
      );

      const start = performance.now();
      const tick = (now: number) => {
        const rawT = Math.min(1, (now - start) / DURATION);
        const p = easeInOutCubic(rawT);

        // Expanding central pool + final surge to 100% coverage
        const surge = p > 0.65 ? ((p - 0.65) / 0.35) * maxR * 0.65 : 0;
        const coreR = Math.max(0, maxR * 0.62 * Math.pow(p, 1.15) + surge);
        coreCircle.setAttribute("r", coreR.toFixed(1));

        for (const t of tendrils) {
          const len = maxR * 1.15 * p * t.speed;
          for (let d = 0; d < DOTS_PER_TENDRIL; d++) {
            const u = (d + 1) / DOTS_PER_TENDRIL;
            const r = len * u;
            const a = t.angle + Math.sin(u * t.freq + t.phase + rawT * 2.4) * t.amp * u;
            const cx = ox + Math.cos(a) * r;
            const cy = oy + Math.sin(a) * r;
            const rad = (t.baseW * (0.7 + 0.6 * p) * Math.pow(1 - u * 0.85, 1.1)) * 0.65;
            t.dots[d].setAttribute("cx", cx.toFixed(1));
            t.dots[d].setAttribute("cy", cy.toFixed(1));
            t.dots[d].setAttribute("r", rad.toFixed(1));
          }
        }

        for (const drop of droplets) {
          const dist = maxR * drop.distScale * p * drop.speed;
          const dx = ox + Math.cos(drop.angle) * dist;
          const dy = oy + Math.sin(drop.angle) * dist;
          const dr = drop.maxRadius * (0.35 + 0.85 * p);
          drop.el.setAttribute("cx", dx.toFixed(1));
          drop.el.setAttribute("cy", dy.toFixed(1));
          drop.el.setAttribute("r", dr.toFixed(1));
        }

        if (rawT < 1) {
          requestAnimationFrame(tick);
        } else {
          coreCircle.setAttribute("r", String(maxR * 1.4));
          anim.finish();
        }
      };

      requestAnimationFrame(tick);
    });

    transition.finished.finally(() => {
      document.documentElement.classList.remove("venom-transitioning");
      clipPath.innerHTML = "";
      isAnimating = false;
    });
  });
}
