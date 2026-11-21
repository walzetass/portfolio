import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface PlanetPayload {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  proficiencyLabel: string;
  hex: string;
  svgPath: string | null;
  palette: [string, string, string];
  style: "banded" | "terrestrial" | "gas" | "cratered" | "crystal";
  hasRing: boolean;
  sizeWeight: number;
}

interface SunPayload {
  name: string;
  ownerName: string;
  totalSkills: number;
  categoryCount: number;
  description: string;
}

interface PlanetInstance {
  index: number;
  data: PlanetPayload;
  pivot: THREE.Group;
  mesh: THREE.Mesh;
  logoSprite: THREE.Sprite;
  selectionRing: THREE.Mesh;
  orbitLine: THREE.LineLoop;
  orbitMat: THREE.LineBasicMaterial;
  hitMesh: THREE.Mesh;
  semiMajor: number;
  semiMinor: number;
  tiltX: number;
  tiltZ: number;
  angle: number;
  orbitSpeed: number;
  spinSpeed: number;
  radius: number;
}

function hexLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createSunTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, "#F59E0B");
  grad.addColorStop(0.25, "#FDBA74");
  grad.addColorStop(0.5, "#FFF7ED");
  grad.addColorStop(0.75, "#FB923C");
  grad.addColorStop(1, "#EA580C");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  const rand = seededRandom(42);
  for (let i = 0; i < 340; i++) {
    const x = rand() * c.width;
    const y = rand() * c.height;
    const rx = 8 + rand() * 34;
    const ry = 4 + rand() * 14;
    ctx.fillStyle = i % 3 === 0 ? "rgba(255,251,235,0.22)" : "rgba(194,65,12,0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createCoronaTexture(accentHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 245, 220, 0.95)");
  grad.addColorStop(0.28, "rgba(251, 146, 60, 0.55)");
  grad.addColorStop(0.58, accentHex + "2E");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlanetTextures(
  palette: [string, string, string],
  style: PlanetPayload["style"],
  seed: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext("2d")!;

  const [primary, deep, highlight] = palette;
  const rand = seededRandom(seed * 97 + 13);

  // Base atmospheric gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, deep);
  baseGrad.addColorStop(0.22, primary);
  baseGrad.addColorStop(0.5, highlight);
  baseGrad.addColorStop(0.78, primary);
  baseGrad.addColorStop(1, deep);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, w, h);

  if (style === "banded" || style === "gas") {
    const bandCount = style === "gas" ? 26 : 16;
    for (let i = 0; i < bandCount; i++) {
      const y = rand() * h;
      const bh = 4 + rand() * 18;
      ctx.fillStyle = i % 3 === 0 ? highlight : i % 2 === 0 ? deep : primary;
      ctx.globalAlpha = 0.18 + rand() * 0.28;
      ctx.fillRect(0, y, w, bh);

      bctx.fillStyle = i % 2 === 0 ? "#A8A8A8" : "#5A5A5A";
      bctx.globalAlpha = 0.25;
      bctx.fillRect(0, y, w, bh);
    }
    // Subtle storm ovals
    for (let i = 0; i < 12; i++) {
      const x = rand() * w;
      const y = 30 + rand() * (h - 60);
      const rx = 12 + rand() * 28;
      const ry = 5 + rand() * 12;
      ctx.fillStyle = i % 2 === 0 ? highlight : deep;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "terrestrial") {
    // Continental landmasses & cloud wisps
    for (let i = 0; i < 42; i++) {
      const x = rand() * w;
      const y = 20 + rand() * (h - 40);
      const r = 14 + rand() * 34;
      ctx.fillStyle = i % 3 === 0 ? deep : primary;
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.35, r * 0.75, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = "#C0C0C0";
      bctx.globalAlpha = 0.35;
      bctx.beginPath();
      bctx.ellipse(x, y, r * 1.3, r * 0.7, rand() * Math.PI, 0, Math.PI * 2);
      bctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = "#FFFFFF";
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 24 + rand() * 48, 4 + rand() * 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "cratered") {
    for (let i = 0; i < 75; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 4 + rand() * 18;
      ctx.fillStyle = deep;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = highlight;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      bctx.fillStyle = "#404040";
      bctx.globalAlpha = 0.5;
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }
  } else {
    // Crystal / faceted atmospheric streaks
    for (let i = 0; i < 55; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rx = 18 + rand() * 46;
      const ry = 8 + rand() * 20;
      ctx.fillStyle = i % 2 === 0 ? highlight : deep;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (rand() - 0.5) * 1.2, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = i % 2 === 0 ? "#B5B5B5" : "#555555";
      bctx.globalAlpha = 0.3;
      bctx.beginPath();
      bctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  ctx.globalAlpha = 1;
  bctx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, bumpMap };
}

function createLogoMedallionTexture(planet: PlanetPayload): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;

  const cx = size / 2;
  const cy = size / 2;
  const lum = hexLuminance(planet.hex);
  const useLightPlate = lum < 0.22;

  // Subtle dark/light cosmic medallion behind official logo for crisp readability
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.fillStyle = useLightPlate ? "rgba(245, 246, 250, 0.95)" : "rgba(10, 12, 18, 0.86)";
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = useLightPlate ? "rgba(255, 255, 255, 0.9)" : planet.palette[0];
  ctx.stroke();

  // Inner subtle ring
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = useLightPlate ? "rgba(15, 23, 42, 0.12)" : "rgba(255, 255, 255, 0.14)";
  ctx.stroke();

  if (planet.svgPath) {
    // Official Simple Icons SVG path is authored in 24x24 coordinate space
    const iconScale = 4.9;
    const offset = cx - 12 * iconScale;
    ctx.translate(offset, offset);
    ctx.scale(iconScale, iconScale);
    const path2d = new Path2D(planet.svgPath);
    ctx.fillStyle = useLightPlate ? planet.hex : planet.hex;
    ctx.fill(path2d);
  } else {
    // Clean geometric glyph fallback only when no Simple Icon exists
    ctx.fillStyle = useLightPlate ? "#0F172A" : planet.palette[2];
    ctx.font = "600 62px 'Geist Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const abbr = planet.name
      .split(/[\s./-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    ctx.fillText(abbr || "●", cx, cy + 2);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createAtmosphereMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.8);
        gl_FragColor = vec4(uColor, fresnel * 0.55);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    depthWrite: false,
  });
}

export function initSolarSystem() {
  const container = document.getElementById("solar-system-canvas");
  if (!container) return;

  const rawPlanets = container.getAttribute("data-planets");
  const rawSun = container.getAttribute("data-sun");
  const locale = container.getAttribute("data-locale") || "en";
  const isId = locale === "id";

  const planetsData: PlanetPayload[] = rawPlanets ? JSON.parse(rawPlanets) : [];
  const sunData: SunPayload = rawSun
    ? JSON.parse(rawSun)
    : {
        name: "Software Engineer",
        ownerName: "M. Ihwal Maulana",
        totalSkills: planetsData.length,
        categoryCount: 0,
        description: "",
      };

  if (planetsData.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const accentCss =
    getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#8B5CF6";
  const accentColor = new THREE.Color(accentCss);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.setClearColor(0x08090e, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);
  const skeleton = document.getElementById("solar-loading-skeleton");
  if (skeleton) {
    skeleton.classList.add("opacity-0", "pointer-events-none");
    setTimeout(() => skeleton.remove(), 350);
  }

  const scene = new THREE.Scene();

  const getResponsiveFov = (w: number) => (w < 640 ? 52 : w < 1024 ? 46 : 42);

  const getOverviewCameraPos = () => {
    const w = container.clientWidth || 360;
    const h = container.clientHeight || 340;
    const aspect = Math.max(0.65, w / h);
    const maxOrbit = 3.4 + planetsData.length * 1.18;
    if (w < 640) {
      // Closer, steeper angle on mobile so inner/mid planets are larger & easy to tap
      const scale = aspect < 1 ? 1 / aspect : 1;
      return new THREE.Vector3(0, maxOrbit * 0.68 * scale, maxOrbit * 0.88 * scale);
    }
    if (w < 1024) {
      return new THREE.Vector3(0, maxOrbit * 0.56, maxOrbit * 1.08);
    }
    return new THREE.Vector3(0, maxOrbit * 0.48, maxOrbit * 1.06);
  };

  const camera = new THREE.PerspectiveCamera(
    getResponsiveFov(container.clientWidth),
    Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
    0.1,
    260
  );
  const defaultCamPos = getOverviewCameraPos();
  camera.position.copy(defaultCamPos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.8;
  controls.maxDistance = Math.max(44, 16 + planetsData.length * 2.6);
  controls.maxPolarAngle = Math.PI * 0.85;

  // Subtle Starfield
  const starCount = 560;
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const starRand = seededRandom(777);
  for (let i = 0; i < starCount; i++) {
    const dist = 48 + starRand() * 95;
    const theta = starRand() * Math.PI * 2;
    const phi = Math.acos(2 * starRand() - 1);
    starPositions[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = dist * Math.cos(phi);

    const tint = starRand();
    const c = new THREE.Color().setRGB(
      tint > 0.85 ? 0.82 : 0.9,
      tint > 0.85 ? 0.76 : 0.92,
      tint > 0.7 ? 1.0 : 0.95
    );
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.24,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    sizeAttenuation: true,
    depthWrite: false,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Cinematic Lighting
  const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.36);
  scene.add(ambientLight);
  const hemiLight = new THREE.HemisphereLight(0xd8b4fe, 0x0f172a, 0.28);
  scene.add(hemiLight);
  const sunLight = new THREE.PointLight(0xfff1d6, 4.4, 0, 0.35);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  // Central Sun ("Software Engineer")
  const sunRadius = 1.65;
  const sunTex = createSunTexture();
  const sunGeo = new THREE.SphereGeometry(sunRadius, 48, 48);
  const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
  const sunMesh = new THREE.Mesh(sunGeo, sunMat);
  sunMesh.userData = { kind: "sun" };
  scene.add(sunMesh);

  const coronaTex = createCoronaTexture(accentCss);
  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(sunRadius * 4.4, sunRadius * 4.4, 1);
  scene.add(coronaSprite);

  // Planets & Elliptical Orbits
  const planets: PlanetInstance[] = [];
  const pickableMeshes: THREE.Object3D[] = [sunMesh];
  const disposables: { dispose: () => void }[] = [
    starGeo,
    starMat,
    sunTex,
    sunGeo,
    sunMat,
    coronaTex,
    coronaMat,
  ];

  planetsData.forEach((data, idx) => {
    const semiMajor = 3.5 + idx * 1.18;
    const eccentricity = 0.84 + (idx % 3) * 0.045;
    const semiMinor = semiMajor * eccentricity;
    const tiltX = ((idx % 5) - 2) * 0.045;
    const tiltZ = (((idx + 2) % 5) - 2) * 0.035;

    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(tiltX, 0, tiltZ);
    scene.add(orbitGroup);

    // Elliptical Orbit Path
    const segs = 128;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s < segs; s++) {
      const theta = (s / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * semiMajor, 0, Math.sin(theta) * semiMinor));
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: idx % 2 === 0 ? accentColor : new THREE.Color(0x64748b),
      transparent: true,
      opacity: 0.22,
    });
    const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
    orbitGroup.add(orbitLine);
    disposables.push(orbitGeo, orbitMat);

    // Planet Pivot
    const pivot = new THREE.Group();
    orbitGroup.add(pivot);

    const baseRadius = 0.44 + (idx % 3) * 0.05;
    const radius = Math.min(0.72, Math.max(0.42, baseRadius * data.sizeWeight));

    const { map, bumpMap } = createPlanetTextures(data.palette, data.style, idx + 1);
    const planetGeo = new THREE.SphereGeometry(radius, 36, 36);
    const planetMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.03,
      roughness: data.style === "crystal" ? 0.32 : data.style === "gas" ? 0.65 : 0.72,
      metalness: data.style === "crystal" ? 0.25 : 0.08,
    });
    const mesh = new THREE.Mesh(planetGeo, planetMat);
    mesh.rotation.z = ((idx % 4) - 1.5) * 0.14;
    mesh.userData = { kind: "planet", index: idx };
    pivot.add(mesh);
    disposables.push(map, bumpMap, planetGeo, planetMat);

    // Subtle Atmospheric Rim Glow
    const atmoGeo = new THREE.SphereGeometry(radius * 1.12, 28, 28);
    const atmoMat = createAtmosphereMaterial(data.palette[2]);
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    pivot.add(atmoMesh);
    disposables.push(atmoGeo, atmoMat);

    // Optional Planetary Ring (React, Flutter, Docker, Astro, Three.js, Gemini)
    if (data.hasRing) {
      const ringGeo = new THREE.RingGeometry(radius * 1.32, radius * 1.72, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(data.palette[2]),
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2 - 0.35;
      pivot.add(ringMesh);
      disposables.push(ringGeo, ringMat);
    }

    // Selection Highlight Ring
    const selGeo = new THREE.RingGeometry(radius * 1.42, radius * 1.54, 48);
    const selMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const selectionRing = new THREE.Mesh(selGeo, selMat);
    selectionRing.rotation.x = Math.PI / 2;
    pivot.add(selectionRing);
    disposables.push(selGeo, selMat);

    // Official Technology Logo Sprite (always faces camera, sits cleanly in front of planet)
    const logoTex = createLogoMedallionTexture(data);
    const logoMat = new THREE.SpriteMaterial({
      map: logoTex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const logoSprite = new THREE.Sprite(logoMat);
    const logoSize = radius * 1.28;
    logoSprite.scale.set(logoSize, logoSize, 1);
    logoSprite.userData = { kind: "planet", index: idx };
    pivot.add(logoSprite);
    disposables.push(logoTex, logoMat);

    // Slightly larger invisible hit sphere for effortless touch/mouse selection
    const hitGeo = new THREE.SphereGeometry(radius * 1.35, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.userData = { kind: "planet", index: idx };
    pivot.add(hitMesh);
    pickableMeshes.push(hitMesh);
    disposables.push(hitGeo, hitMat);

    // Initial well-distributed golden-angle phase so planets never cluster
    const angle = idx * 2.399963 + 0.5;
    const orbitSpeed = (0.34 / Math.sqrt(semiMajor)) * (idx % 2 === 0 ? 1 : 0.92);
    const spinSpeed = 0.25 + (idx % 4) * 0.08;

    pivot.position.set(Math.cos(angle) * semiMajor, 0, Math.sin(angle) * semiMinor);

    planets.push({
      index: idx,
      data,
      pivot,
      mesh,
      logoSprite,
      selectionRing,
      orbitLine,
      orbitMat,
      hitMesh,
      semiMajor,
      semiMinor,
      tiltX,
      tiltZ,
      angle,
      orbitSpeed,
      spinSpeed,
      radius,
    });
  });

  // Inspector Panel Elements
  const panelKicker = document.getElementById("solar-panel-kicker");
  const panelOrbitBadge = document.getElementById("solar-panel-orbit-badge");
  const panelLogoWrap = document.getElementById("solar-panel-logo-wrap");
  const panelTitle = document.getElementById("solar-panel-title");
  const panelSubtitle = document.getElementById("solar-panel-subtitle");
  const panelBadges = document.getElementById("solar-panel-badges");
  const panelDesc = document.getElementById("solar-panel-desc");
  const telOrbit = document.getElementById("solar-tel-orbit");
  const telSpeed = document.getElementById("solar-tel-speed");
  const tooltip = document.getElementById("solar-hover-tooltip");
  const tooltipDot = document.getElementById("solar-tooltip-dot");
  const tooltipName = document.getElementById("solar-tooltip-name");
  const tooltipCat = document.getElementById("solar-tooltip-cat");
  const chipButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".solar-chip"));

  let selectedIndex: number | null = null; // null = Sun / Overview
  let hoveredIndex: number | null = null;
  let cameraFocusMode: "overview" | "sun" | "planet" = "overview";
  let userInteracting = false;

  const desiredTarget = new THREE.Vector3(0, 0, 0);
  const desiredCamPos = defaultCamPos.clone();
  const tmpWorldPos = new THREE.Vector3();
  const tmpCamDir = new THREE.Vector3();

  function renderPanelForSun() {
    if (panelKicker) panelKicker.textContent = isId ? "INTI SISTEM" : "SOLAR CORE";
    if (panelOrbitBadge) panelOrbitBadge.textContent = "CENTER";
    if (panelLogoWrap) {
      panelLogoWrap.style.borderColor = "rgba(255,255,255,0.15)";
      panelLogoWrap.style.backgroundColor = "rgba(255,255,255,0.04)";
      panelLogoWrap.innerHTML = `<svg class="h-6 w-6 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"></path></svg>`;
    }
    if (panelTitle) panelTitle.textContent = sunData.name;
    if (panelSubtitle) panelSubtitle.textContent = sunData.ownerName;
    if (panelBadges) {
      panelBadges.innerHTML = `
        <span class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/80">${sunData.totalSkills} ${isId ? "Teknologi" : "Technologies"}</span>
        <span class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/80">${sunData.categoryCount} ${isId ? "Kategori" : "Categories"}</span>
      `;
    }
    if (panelDesc) panelDesc.textContent = sunData.description;
    if (telOrbit) telOrbit.textContent = "0.00 AU";
    if (telSpeed) telSpeed.textContent = isId ? "Pusat Gravitasi" : "Core Anchor";

    chipButtons.forEach((btn) => {
      btn.classList.remove("border-accent", "bg-accent/15", "text-white");
    });
  }

  function renderPanelForPlanet(p: PlanetInstance) {
    const { data } = p;
    const lum = hexLuminance(data.hex);
    const useLightPlate = lum < 0.22;

    if (panelKicker) panelKicker.textContent = data.categoryLabel.toUpperCase();
    if (panelOrbitBadge) panelOrbitBadge.textContent = `ORBIT #${String(p.index + 1).padStart(2, "0")}`;
    if (panelLogoWrap) {
      panelLogoWrap.style.borderColor = data.palette[0] + "88";
      panelLogoWrap.style.backgroundColor = useLightPlate ? "rgba(245,246,250,0.95)" : "rgba(255,255,255,0.04)";
      if (data.svgPath) {
        panelLogoWrap.innerHTML = `<svg class="h-6 w-6" viewBox="0 0 24 24" fill="${data.hex}" aria-hidden="true"><path d="${data.svgPath}"></path></svg>`;
      } else {
        panelLogoWrap.innerHTML = `<span class="font-mono text-sm font-semibold" style="color:${data.palette[2]}">${data.name.slice(0, 2).toUpperCase()}</span>`;
      }
    }
    if (panelTitle) panelTitle.textContent = data.name;
    if (panelSubtitle) panelSubtitle.textContent = data.categoryLabel;
    if (panelBadges) {
      const badges: string[] = [];
      if (data.proficiencyLabel) {
        badges.push(
          `<span class="rounded-md border border-accent/40 bg-accent/15 px-2.5 py-1 font-mono text-[11px] text-white">${data.proficiencyLabel}</span>`
        );
      }
      badges.push(
        `<span class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-white/75">${data.categoryLabel}</span>`
      );
      panelBadges.innerHTML = badges.join("");
    }
    if (panelDesc) {
      panelDesc.textContent =
        data.description ||
        (isId
          ? `Digunakan secara aktif dalam pengembangan ${data.categoryLabel.toLowerCase()} pada proyek produksi.`
          : `Actively applied in ${data.categoryLabel.toLowerCase()} engineering across production projects.`);
    }
    if (telOrbit) telOrbit.textContent = `${(p.semiMajor * 0.28).toFixed(2)} AU`;
    if (telSpeed) telSpeed.textContent = `${(p.orbitSpeed * 100).toFixed(1)} km/s`;

    chipButtons.forEach((btn) => {
      const isSelected = Number(btn.getAttribute("data-select-planet")) === p.index;
      btn.classList.toggle("border-accent", isSelected);
      btn.classList.toggle("bg-accent/15", isSelected);
      btn.classList.toggle("text-white", isSelected);
    });
  }

  function selectPlanet(index: number) {
    const p = planets[index];
    if (!p) return;
    selectedIndex = index;
    cameraFocusMode = "planet";
    userInteracting = false;
    renderPanelForPlanet(p);
  }

  function focusSun() {
    selectedIndex = null;
    cameraFocusMode = "sun";
    userInteracting = false;
    desiredTarget.set(0, 0, 0);
    desiredCamPos.set(0, 3.4, 7.6);
    renderPanelForSun();
  }

  function resetCamera() {
    selectedIndex = null;
    cameraFocusMode = "overview";
    userInteracting = false;
    desiredTarget.set(0, 0, 0);
    desiredCamPos.copy(getOverviewCameraPos());
    renderPanelForSun();
  }

  controls.addEventListener("start", () => {
    userInteracting = true;
  });

  // Pointer Raycasting for Hover & Click
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-9, -9);
  let downX = 0;
  let downY = 0;

  function updatePointer(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    return rect;
  }

  renderer.domElement.addEventListener("pointerdown", (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const rect = updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);

    if (hits.length > 0) {
      const meta = hits[0].object.userData;
      renderer.domElement.style.cursor = "pointer";
      if (meta.kind === "planet") {
        hoveredIndex = meta.index;
        const p = planets[meta.index];
        if (tooltip && tooltipName && tooltipCat && tooltipDot && p) {
          tooltipName.textContent = p.data.name;
          tooltipCat.textContent = `· ${p.data.categoryLabel}`;
          tooltipDot.style.backgroundColor = p.data.palette[0];
          tooltip.style.left = `${e.clientX - rect.left}px`;
          tooltip.style.top = `${e.clientY - rect.top}px`;
          tooltip.classList.remove("hidden");
          tooltip.classList.add("flex");
        }
      } else if (meta.kind === "sun") {
        hoveredIndex = null;
        if (tooltip && tooltipName && tooltipCat && tooltipDot) {
          tooltipName.textContent = sunData.name;
          tooltipCat.textContent = isId ? "· Inti Sistem" : "· Solar Core";
          tooltipDot.style.backgroundColor = "#F59E0B";
          tooltip.style.left = `${e.clientX - rect.left}px`;
          tooltip.style.top = `${e.clientY - rect.top}px`;
          tooltip.classList.remove("hidden");
          tooltip.classList.add("flex");
        }
      }
    } else {
      hoveredIndex = null;
      renderer.domElement.style.cursor = "grab";
      if (tooltip) {
        tooltip.classList.add("hidden");
        tooltip.classList.remove("flex");
      }
    }
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    hoveredIndex = null;
    if (tooltip) {
      tooltip.classList.add("hidden");
      tooltip.classList.remove("flex");
    }
  });

  renderer.domElement.addEventListener("pointerup", (e) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved > 8) return; // Ignore drags
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0) {
      const meta = hits[0].object.userData;
      if (meta.kind === "planet") {
        selectPlanet(meta.index);
      } else if (meta.kind === "sun") {
        focusSun();
      }
    }
  });

  // HUD Button Listeners
  document.getElementById("solar-reset-btn")?.addEventListener("click", resetCamera);
  document.getElementById("solar-focus-sun-btn")?.addEventListener("click", focusSun);
  document.getElementById("solar-prev-btn")?.addEventListener("click", () => {
    const nextIdx =
      selectedIndex === null ? planets.length - 1 : (selectedIndex - 1 + planets.length) % planets.length;
    selectPlanet(nextIdx);
  });
  document.getElementById("solar-next-btn")?.addEventListener("click", () => {
    const nextIdx = selectedIndex === null ? 0 : (selectedIndex + 1) % planets.length;
    selectPlanet(nextIdx);
  });
  chipButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-select-planet"));
      if (!Number.isNaN(idx)) selectPlanet(idx);
    });
  });

  // ResizeObserver for crisp responsive viewport across mobile / tablet / desktop
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.fov = getResponsiveFov(w);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (cameraFocusMode === "overview" && !userInteracting) {
      desiredCamPos.copy(getOverviewCameraPos());
    }
  });
  resizeObserver.observe(container);

  // Pause WebGL loop when scrolled off-screen for performance
  let isInViewport = true;
  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      isInViewport = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  visibilityObserver.observe(container);

  // Animation Loop (using performance.now() to avoid deprecated THREE.Clock)
  let rafId = 0;
  let lastTime = performance.now();

  function animate(now: number) {
    rafId = requestAnimationFrame(animate);
    if (!isInViewport) {
      lastTime = now;
      return;
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    // Sun gentle rotation
    if (!reducedMotion) {
      sunMesh.rotation.y += dt * 0.14;
      starField.rotation.y += dt * 0.008;
    }

    // Update planets continuously (never freezes when inspecting!)
    for (const p of planets) {
      if (!reducedMotion) {
        p.angle += p.orbitSpeed * dt;
        p.mesh.rotation.y += p.spinSpeed * dt;
      }
      p.pivot.position.set(Math.cos(p.angle) * p.semiMajor, 0, Math.sin(p.angle) * p.semiMinor);

      // Keep official technology logo facing camera & cleanly positioned in front of the sphere
      p.pivot.getWorldPosition(tmpWorldPos);
      tmpCamDir.subVectors(camera.position, tmpWorldPos).normalize();
      // Convert world direction into pivot local space
      const invQuat = p.pivot.parent!.quaternion.clone().invert();
      tmpCamDir.applyQuaternion(invQuat);
      p.logoSprite.position.copy(tmpCamDir).multiplyScalar(p.radius * 1.18);

      const isSelected = selectedIndex === p.index;
      const isHovered = hoveredIndex === p.index;

      // Orbit & selection highlight transitions
      const targetOrbitOpacity = isSelected ? 0.85 : isHovered ? 0.58 : 0.2;
      p.orbitMat.opacity += (targetOrbitOpacity - p.orbitMat.opacity) * 0.12;
      p.orbitMat.color.lerp(
        isSelected || isHovered ? accentColor : p.index % 2 === 0 ? accentColor : new THREE.Color(0x64748b),
        0.12
      );

      const selMat = p.selectionRing.material as THREE.MeshBasicMaterial;
      const targetSelOpacity = isSelected ? 0.9 : isHovered ? 0.45 : 0;
      selMat.opacity += (targetSelOpacity - selMat.opacity) * 0.14;
      if (isSelected) {
        p.selectionRing.rotation.z += dt * 0.9;
      }

      const targetScale = isSelected ? 1.14 : isHovered ? 1.08 : 1.0;
      p.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }

    // Smooth Camera Focus & Tracking
    if (!userInteracting) {
      if (cameraFocusMode === "planet" && selectedIndex !== null) {
        const p = planets[selectedIndex];
        if (p) {
          p.pivot.getWorldPosition(tmpWorldPos);
          desiredTarget.copy(tmpWorldPos);
          const radialOut = tmpWorldPos.clone().normalize();
          const focusDist = (container?.clientWidth ?? 1024) < 640 ? 4.2 : 4.8;
          desiredCamPos
            .copy(tmpWorldPos)
            .addScaledVector(radialOut, focusDist)
            .add(new THREE.Vector3(0, 1.8, 0));
        }
      }
      controls.target.lerp(desiredTarget, 0.065);
      camera.position.lerp(desiredCamPos, 0.055);
    } else if (cameraFocusMode === "planet" && selectedIndex !== null) {
      // Keep target softly following selected planet even after drag
      const p = planets[selectedIndex];
      if (p) {
        p.pivot.getWorldPosition(tmpWorldPos);
        controls.target.lerp(tmpWorldPos, 0.08);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  // Cleanup on page navigation/unload
  window.addEventListener(
    "beforeunload",
    () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
    { once: true }
  );
}
