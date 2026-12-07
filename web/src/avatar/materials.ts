import * as THREE from "three";

/**
 * Shared procedural PBR maps and studio photography environment for Cogitator 3D assets.
 * Generated once on demand with tiny 2D canvases (zero network assets, consistent industrial finish).
 */

export interface ProceduralMaps {
  brushedBump: THREE.CanvasTexture;
  brushedRough: THREE.CanvasTexture;
  ceramicBump: THREE.CanvasTexture;
  knurlBump: THREE.CanvasTexture;
  grilleColor: THREE.CanvasTexture;
  grilleBump: THREE.CanvasTexture;
  glow: THREE.CanvasTexture;
}

let cachedMaps: ProceduralMaps | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function configureRepeat(tex: THREE.CanvasTexture, rx: number, ry: number, srgb = false): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Lazily generates crisp micro-surface maps (brushed metal, bead-blasted ceramic, knurling, speaker grille). */
export function getProceduralMaps(): ProceduralMaps {
  if (cachedMaps) return cachedMaps;
  const rand = lcg(421337);

  // 1. Linear brushed metal (bump + roughness)
  const [bCanvas, bCtx] = makeCanvas(256, 256);
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 256, 256);
  rCtx.fillStyle = "#525252";
  rCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const streak = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    bCtx.fillRect(0, y, 256, 1);
    const rough = Math.floor(54 + rand() * 58);
    rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
    rCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 24 + rand() * 96;
    const v = Math.floor(92 + rand() * 72);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.fillRect(x, y, len, 1);
  }
  const brushedBump = configureRepeat(new THREE.CanvasTexture(bCanvas), 2, 2);
  const brushedRough = configureRepeat(new THREE.CanvasTexture(rCanvas), 2, 2);

  // 2. Bead-blasted anodized ceramic / Leica-style matte micro-grain
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const cImg = cCtx.createImageData(256, 256);
  for (let i = 0; i < cImg.data.length; i += 4) {
    const n = Math.floor(114 + rand() * 28);
    cImg.data[i] = n;
    cImg.data[i + 1] = n;
    cImg.data[i + 2] = n;
    cImg.data[i + 3] = 255;
  }
  cCtx.putImageData(cImg, 0, 0);
  const ceramicBump = configureRepeat(new THREE.CanvasTexture(cCanvas), 4, 4);

  // 3. Precision watch-crown / camera-lens knurling bump
  const [kCanvas, kCtx] = makeCanvas(128, 128);
  kCtx.fillStyle = "#505050";
  kCtx.fillRect(0, 0, 128, 128);
  const step = 8;
  for (let x = 0; x < 128; x += step) {
    const grad = kCtx.createLinearGradient(x, 0, x + step, 0);
    grad.addColorStop(0, "#242424");
    grad.addColorStop(0.5, "#f0f0f0");
    grad.addColorStop(1, "#242424");
    kCtx.fillStyle = grad;
    kCtx.fillRect(x, 0, step, 128);
  }
  // Subtle horizontal groove bands to turn vertical ribs into machined diamond knurling
  kCtx.fillStyle = "rgba(25,25,25,0.35)";
  for (let y = 0; y < 128; y += 16) kCtx.fillRect(0, y, 128, 2);
  const knurlBump = configureRepeat(new THREE.CanvasTexture(kCanvas), 4, 1);

  // 4. Dieter Rams / Braun perforated acoustic speaker matrix (color + bump)
  const [gcCanvas, gcCtx] = makeCanvas(256, 128);
  const [gbCanvas, gbCtx] = makeCanvas(256, 128);
  gcCtx.fillStyle = "#262a33";
  gcCtx.fillRect(0, 0, 256, 128);
  gbCtx.fillStyle = "#d8d8d8";
  gbCtx.fillRect(0, 0, 256, 128);
  const cols = 11, rows = 5;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Soft rounded-pill dot matrix: skip the 4 outermost corners for refined industrial geometry
      if ((row === 0 || row === rows - 1) && (col === 0 || col === cols - 1)) continue;
      const cx = 20 + col * 21.6;
      const cy = 20 + row * 22;
      // Subtle metallic countersink ring
      gcCtx.beginPath();
      gcCtx.arc(cx, cy, 6.2, 0, Math.PI * 2);
      gcCtx.fillStyle = "#3a404d";
      gcCtx.fill();
      gcCtx.beginPath();
      gcCtx.arc(cx, cy, 4.6, 0, Math.PI * 2);
      gcCtx.fillStyle = "#06070a";
      gcCtx.fill();

      gbCtx.beginPath();
      gbCtx.arc(cx, cy, 6.0, 0, Math.PI * 2);
      gbCtx.fillStyle = "#888888";
      gbCtx.fill();
      gbCtx.beginPath();
      gbCtx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      gbCtx.fillStyle = "#080808";
      gbCtx.fill();
    }
  }
  const grilleColor = new THREE.CanvasTexture(gcCanvas);
  grilleColor.colorSpace = THREE.SRGBColorSpace;
  grilleColor.anisotropy = 4;
  const grilleBump = new THREE.CanvasTexture(gbCanvas);
  grilleBump.anisotropy = 4;

  // 5. Tight calibrated optical glow sprite (soft falloff without white-blob blowout)
  const [glCanvas, glCtx] = makeCanvas(128, 128);
  const grad = glCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.18, "rgba(255,255,255,0.36)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.08)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  glCtx.fillStyle = grad;
  glCtx.fillRect(0, 0, 128, 128);
  const glow = new THREE.CanvasTexture(glCanvas);

  cachedMaps = { brushedBump, brushedRough, ceramicBump, knurlBump, grilleColor, grilleBump, glow };
  return cachedMaps;
}

/**
 * Generates a high-contrast horological / product-photography studio environment map.
 * Crisp strip-light softboxes give metallic bevels and sapphire lenses razor-sharp specular highlights.
 */
export function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const [canvas, ctx] = makeCanvas(512, 256);

  // Deep obsidian studio cyclorama gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, "#191c28");
  bg.addColorStop(0.28, "#0f1119");
  bg.addColorStop(0.52, "#090a0f");
  bg.addColorStop(0.75, "#151726");
  bg.addColorStop(1, "#050608");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Helper for crisp product-studio strip softboxes (soft feathered edge, bright core)
  const strip = (x: number, y: number, w: number, h: number, color: string, blur = 12) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  };

  // Overhead warm-white main softbox strip (clean top specular line on cranium & bezels)
  strip(110, 16, 290, 26, "rgba(255, 248, 236, 0.95)", 8);
  strip(150, 22, 210, 12, "#ffffff", 3);

  // Right-front warm architectural key light strip (flatters copper/brass/champagne metals)
  strip(345, 58, 72, 92, "rgba(255, 226, 192, 0.85)", 14);
  strip(365, 72, 28, 64, "rgba(255, 245, 232, 0.95)", 4);

  // Left-rear crisp indigo-violet Cogitator brand rim strip
  strip(46, 62, 62, 110, "rgba(130, 142, 255, 0.9)", 14);
  strip(64, 78, 22, 76, "rgba(198, 206, 255, 0.95)", 4);

  // Subtle cool-slate horizon bounce line (separates lower chin/collar chamfers)
  strip(0, 178, 512, 16, "rgba(82, 92, 130, 0.45)", 10);

  // Pinpoint studio glint for sapphire crystal catchlight
  strip(282, 68, 16, 16, "#ffffff", 2);

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTarget = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();
  return envTarget.texture;
}
