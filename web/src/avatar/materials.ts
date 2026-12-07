import * as THREE from "three";

/**
 * Shared procedural PBR maps and forge-world studio environment for Cogitator's Adeptus Mechanicus 3D assets.
 * Generated once on demand with tiny 2D canvases (zero external asset downloads).
 */

export interface ProceduralMaps {
  brushedBump: THREE.CanvasTexture;
  brushedRough: THREE.CanvasTexture;
  weatheredBump: THREE.CanvasTexture;
  knurlBump: THREE.CanvasTexture;
  clothBump: THREE.CanvasTexture;
  cogTrimColor: THREE.CanvasTexture;
  cogTrimBump: THREE.CanvasTexture;
  hoseBump: THREE.CanvasTexture;
  parchmentColor: THREE.CanvasTexture;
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

/** Lazily generates grimdark industrial PBR maps (brushed/weathered metal, knurling, crimson twill, cog-tooth trim, corrugated hose, parchment). */
export function getProceduralMaps(): ProceduralMaps {
  if (cachedMaps) return cachedMaps;
  const rand = lcg(400001);

  // 1. Brushed & slightly battle-scuffed brass/iron (bump + roughness)
  const [bCanvas, bCtx] = makeCanvas(256, 256);
  const [rCanvas, rCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 256, 256);
  rCtx.fillStyle = "#5c5c5c";
  rCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const streak = Math.floor(110 + rand() * 36);
    bCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    bCtx.fillRect(0, y, 256, 1);
    const rough = Math.floor(62 + rand() * 64);
    rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
    rCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 480; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 16 + rand() * 78;
    const v = Math.floor(84 + rand() * 88);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.36)`;
    bCtx.fillRect(x, y, len, 1);
  }
  const brushedBump = configureRepeat(new THREE.CanvasTexture(bCanvas), 2, 2);
  const brushedRough = configureRepeat(new THREE.CanvasTexture(rCanvas), 2, 2);

  // 2. Hammered / pitted forge-world cast gunmetal bump
  const [wCanvas, wCtx] = makeCanvas(256, 256);
  const wImg = wCtx.createImageData(256, 256);
  for (let i = 0; i < wImg.data.length; i += 4) {
    const n = Math.floor(104 + rand() * 48);
    wImg.data[i] = n;
    wImg.data[i + 1] = n;
    wImg.data[i + 2] = n;
    wImg.data[i + 3] = 255;
  }
  wCtx.putImageData(wImg, 0, 0);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.5 + rand() * 5;
    wCtx.beginPath();
    wCtx.arc(x, y, r, 0, Math.PI * 2);
    wCtx.fillStyle = rand() > 0.5 ? "rgba(58,58,58,0.28)" : "rgba(196,196,196,0.2)";
    wCtx.fill();
  }
  const weatheredBump = configureRepeat(new THREE.CanvasTexture(wCanvas), 3, 3);

  // 3. Precision machined lens & cog-collar knurling bump
  const [kCanvas, kCtx] = makeCanvas(128, 128);
  kCtx.fillStyle = "#505050";
  kCtx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) {
    const grad = kCtx.createLinearGradient(x, 0, x + 8, 0);
    grad.addColorStop(0, "#1d1d1d");
    grad.addColorStop(0.5, "#f2f2f2");
    grad.addColorStop(1, "#1d1d1d");
    kCtx.fillStyle = grad;
    kCtx.fillRect(x, 0, 8, 128);
  }
  kCtx.fillStyle = "rgba(20,20,20,0.4)";
  for (let y = 0; y < 128; y += 16) kCtx.fillRect(0, y, 128, 2);
  const knurlBump = configureRepeat(new THREE.CanvasTexture(kCanvas), 4, 1);

  // 4. Heavy Martian crimson wool-twill weave bump (Skitarii Ranger cloak & cowl)
  const [clCanvas, clCtx] = makeCanvas(256, 256);
  clCtx.fillStyle = "#808080";
  clCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const twill = ((x + y) >> 2) % 2 === 0;
      const v = twill ? Math.floor(136 + rand() * 34) : Math.floor(84 + rand() * 32);
      clCtx.fillStyle = `rgb(${v},${v},${v})`;
      clCtx.fillRect(x, y, 3, 3);
    }
  }
  // Subtle vertical cloth slub threads
  for (let i = 0; i < 120; i++) {
    const x = rand() * 256;
    const v = Math.floor(96 + rand() * 64);
    clCtx.fillStyle = `rgba(${v},${v},${v},0.18)`;
    clCtx.fillRect(x, 0, 2, 256);
  }
  const clothBump = configureRepeat(new THREE.CanvasTexture(clCanvas), 5, 5);

  // 5. Iconic Adeptus Mechanicus ivory-and-gold cog-tooth border (Opus Machina trim)
  const [ctCanvas, ctCtx] = makeCanvas(512, 64);
  const [ctbCanvas, ctbCtx] = makeCanvas(512, 64);
  // Base deep Mars crimson fabric
  ctCtx.fillStyle = "#6a1218";
  ctCtx.fillRect(0, 0, 512, 64);
  ctbCtx.fillStyle = "#525252";
  ctbCtx.fillRect(0, 0, 512, 64);

  // Subtle weathered bone-ivory edge band + gold piping
  ctCtx.fillStyle = "#c9bca0";
  ctCtx.fillRect(0, 0, 512, 11);
  ctbCtx.fillStyle = "#d0d0d0";
  ctbCtx.fillRect(0, 0, 512, 11);
  ctCtx.fillStyle = "#b88a3e";
  ctCtx.fillRect(0, 0, 512, 3);

  // Crisp square crenellated Mechanicus cog teeth stepping inward onto the crimson cloth
  const toothPeriod = 24;
  for (let x = 0; x < 512; x += toothPeriod) {
    ctCtx.fillStyle = "#cfc2a6";
    ctCtx.fillRect(x + 3, 11, 11, 13);
    ctCtx.fillStyle = "#9c7434";
    ctCtx.fillRect(x + 3, 21, 11, 3);
    ctbCtx.fillStyle = "#e0e0e0";
    ctbCtx.fillRect(x + 3, 11, 11, 13);
  }
  // Fine dark embroidered stitch line
  ctCtx.fillStyle = "#36080c";
  ctCtx.fillRect(0, 29, 512, 3);
  const cogTrimColor = configureRepeat(new THREE.CanvasTexture(ctCanvas), 2, 1, true);
  const cogTrimBump = configureRepeat(new THREE.CanvasTexture(ctbCanvas), 2, 1);

  // 6. Corrugated black rubber/iron rebreather hose ribs
  const [hCanvas, hCtx] = makeCanvas(256, 64);
  const ribPeriod = 16;
  for (let x = 0; x < 256; x += ribPeriod) {
    const grad = hCtx.createLinearGradient(x, 0, x + ribPeriod, 0);
    grad.addColorStop(0, "#141414");
    grad.addColorStop(0.28, "#8c8c8c");
    grad.addColorStop(0.5, "#f5f5f5");
    grad.addColorStop(0.72, "#8c8c8c");
    grad.addColorStop(1, "#141414");
    hCtx.fillStyle = grad;
    hCtx.fillRect(x, 0, ribPeriod, 64);
  }
  const hoseBump = configureRepeat(new THREE.CanvasTexture(hCanvas), 3, 1);

  // 7. Purity seal parchment strip with miniature litany script lines
  const [pCanvas, pCtx] = makeCanvas(128, 256);
  const pGrad = pCtx.createLinearGradient(0, 0, 0, 256);
  pGrad.addColorStop(0, "#e2d4b4");
  pGrad.addColorStop(0.7, "#ccb992");
  pGrad.addColorStop(1, "#a6916a");
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 128, 256);
  pCtx.fillStyle = "rgba(44, 24, 18, 0.72)";
  for (let y = 26; y < 232; y += 14) {
    const w = 52 + rand() * 44;
    pCtx.fillRect(16, y, w, 3);
    if (rand() > 0.4) pCtx.fillRect(16, y + 6, w * 0.65, 2);
  }
  // Tiny crimson rubrication mark at top
  pCtx.fillStyle = "#8a181c";
  pCtx.fillRect(16, 12, 24, 8);
  const parchmentColor = new THREE.CanvasTexture(pCanvas);
  parchmentColor.colorSpace = THREE.SRGBColorSpace;
  parchmentColor.anisotropy = 4;

  // 8. Tight calibrated bionic ocular glow sprite
  const [glCanvas, glCtx] = makeCanvas(128, 128);
  const grad = glCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,0.92)");
  grad.addColorStop(0.18, "rgba(255,255,255,0.42)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  glCtx.fillStyle = grad;
  glCtx.fillRect(0, 0, 128, 128);
  const glow = new THREE.CanvasTexture(glCanvas);

  cachedMaps = {
    brushedBump,
    brushedRough,
    weatheredBump,
    knurlBump,
    clothBump,
    cogTrimColor,
    cogTrimBump,
    hoseBump,
    parchmentColor,
    glow,
  };
  return cachedMaps;
}

/**
 * Generates a dramatic Mars Forge-World studio environment map:
 * warm brass/forge key light, cool Martian steel-cyan rim light, deep crimson under-bounce.
 */
export function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const [canvas, ctx] = makeCanvas(512, 256);

  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, "#1c1924");
  bg.addColorStop(0.3, "#11121a");
  bg.addColorStop(0.56, "#090a0e");
  bg.addColorStop(0.78, "#221014");
  bg.addColorStop(1, "#070506");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  const strip = (x: number, y: number, w: number, h: number, color: string, blur = 12) => {
    ctx.save();
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  };

  // Overhead warm forge-white softbox (defines hood apex & helmet crest)
  strip(115, 14, 280, 26, "rgba(255, 240, 218, 0.92)", 8);
  strip(155, 20, 200, 10, "#fff8ee", 3);

  // Right-front warm candlelit brass key strip
  strip(342, 54, 78, 98, "rgba(255, 208, 152, 0.88)", 14);
  strip(362, 68, 30, 66, "rgba(255, 236, 208, 0.96)", 4);

  // Left-rear cold Martian steel-indigo rim strip (dramatic silhouette edge on crimson cowls & dark iron)
  strip(40, 58, 68, 118, "rgba(122, 168, 255, 0.9)", 14);
  strip(58, 72, 24, 82, "rgba(198, 224, 255, 0.95)", 4);

  // Forge-floor warm crimson/ember subtle horizon bounce
  strip(0, 184, 512, 18, "rgba(150, 42, 36, 0.45)", 12);

  // Sharp catchlight for bionic glass lenses
  strip(284, 66, 16, 16, "#ffffff", 2);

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
