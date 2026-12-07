import * as THREE from "three";

import type { AvatarGenome, AvatarType } from "./genome";
import { getProceduralMaps } from "./materials";

/**
 * Buste mécanique de précision (design industriel : Braun × Teenage Engineering × Leica × horlogerie).
 * 100 % procédural avec textures PBR générées (métal brossé, céramique sablée, moletage, grille acoustique,
 * verre saphir). Chaque archétype possède une silhouette et une architecture optique distinctes.
 */

export interface AvatarState {
  /** 0 = au repos, 1 = au travail. Interpolé par l'appelant. */
  work: number;
  /** 0 = normal, 1 = en erreur. */
  err: number;
}

export interface AvatarHead {
  root: THREE.Group;
  update: (time: number, delta: number, state: AvatarState) => void;
  dispose: () => void;
}

const RED = new THREE.Color(0xff3b30);

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Profil d'engrenage de précision Cogitator (couronnes latérales et logo). */
export function gearGeometry(teeth: number, rIn: number, rOut: number, hole: number, depth: number) {
  const shape = new THREE.Shape();
  const n = teeth * 18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = rIn + (rOut - rIn) * smooth(-0.22, 0.48, Math.cos(a * teeth));
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  if (hole) {
    const path = new THREE.Path();
    path.absarc(0, 0, hole, 0, Math.PI * 2, true);
    shape.holes.push(path);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: depth * 0.28, bevelSize: depth * 0.2, bevelSegments: 2, curveSegments: 24,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

/** Rectangle aux coins arrondis (langage formel Braun / Teenage Engineering). */
function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2, hh = h / 2;
  const cr = Math.min(r, hw * 0.95, hh * 0.95);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

/** Boîtier extrudé à chanfreins nets, centré sur Z. */
function chamferedBox(w: number, h: number, d: number, r: number, bevel = 0.022, segs = 3): THREE.ExtrudeGeometry {
  const innerD = Math.max(0.01, d - bevel * 2);
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.01, r - bevel)), {
    depth: innerD, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: segs, curveSegments: 24,
  });
  g.translate(0, 0, -innerD / 2);
  g.computeVertexNormals();
  return g;
}

/** Cadre biseauté évidé (lunette d'optique ou encadrement de visière). */
function bezelFrame(w: number, h: number, r: number, border: number, depth: number, bevel = 0.01): THREE.ExtrudeGeometry {
  const outer = roundedRectShape(w, h, r);
  const hole = roundedRectShape(Math.max(0.02, w - border * 2), Math.max(0.02, h - border * 2), Math.max(0.008, r - border * 0.8));
  outer.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(outer, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Profil de coque principale sculptée selon l'archétype (plus de sphère basique). */
interface ChassisSpec {
  w: number;
  h: number;
  d: number;
  r: number;
  bevel: number;
  jawW: number;
  jawH: number;
  jawY: number;
  hoodOffset: number;
  bayW: number;
  bayH: number;
  bayY: number;
  bayR: number;
  ceramicTint: number;
  earX: number;
}

const SPECS: Record<AvatarType, ChassisSpec> = {
  intendant: {
    w: 0.9, h: 0.94, d: 0.78, r: 0.34, bevel: 0.068,
    jawW: 0.6, jawH: 0.22, jawY: -0.34, hoodOffset: 0.02,
    bayW: 0.62, bayH: 0.24, bayY: 0.1, bayR: 0.1, ceramicTint: 0x433f3e, earX: 0.47,
  },
  artificier: {
    w: 0.94, h: 0.9, d: 0.8, r: 0.22, bevel: 0.055,
    jawW: 0.64, jawH: 0.22, jawY: -0.33, hoodOffset: 0.02,
    bayW: 0.68, bayH: 0.26, bayY: 0.09, bayR: 0.075, ceramicTint: 0x3b414e, earX: 0.49,
  },
  sentinelle: {
    w: 0.96, h: 0.92, d: 0.84, r: 0.18, bevel: 0.052,
    jawW: 0.68, jawH: 0.22, jawY: -0.34, hoodOffset: 0.05,
    bayW: 0.76, bayH: 0.17, bayY: 0.1, bayR: 0.06, ceramicTint: 0x2f3440, earX: 0.5,
  },
  oracle: {
    w: 0.84, h: 1.02, d: 0.76, r: 0.36, bevel: 0.078,
    jawW: 0.5, jawH: 0.22, jawY: -0.37, hoodOffset: 0.02,
    bayW: 0.56, bayH: 0.33, bayY: 0.11, bayR: 0.16, ceramicTint: 0x45495c, earX: 0.44,
  },
  archiviste: {
    w: 0.98, h: 0.88, d: 0.78, r: 0.26, bevel: 0.058,
    jawW: 0.62, jawH: 0.21, jawY: -0.33, hoodOffset: 0.02,
    bayW: 0.72, bayH: 0.25, bayY: 0.1, bayR: 0.11, ceramicTint: 0x3f4754, earX: 0.51,
  },
  logisticien: {
    w: 0.94, h: 0.9, d: 0.78, r: 0.16, bevel: 0.046,
    jawW: 0.66, jawH: 0.22, jawY: -0.33, hoodOffset: 0.02,
    bayW: 0.68, bayH: 0.21, bayY: 0.1, bayR: 0.055, ceramicTint: 0x383f4f, earX: 0.49,
  },
  novice: {
    w: 0.9, h: 0.9, d: 0.76, r: 0.28, bevel: 0.062,
    jawW: 0.6, jawH: 0.21, jawY: -0.33, hoodOffset: 0.02,
    bayW: 0.64, bayH: 0.23, bayY: 0.1, bayR: 0.1, ceramicTint: 0x464c5a, earX: 0.47,
  },
};

/** Cou tourné au tour (LatheGeometry) : gorges de refroidissement et rotule de précision. */
function neckColumnGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.36),
    new THREE.Vector2(0.24, -0.36),
    new THREE.Vector2(0.25, -0.32),
    new THREE.Vector2(0.21, -0.28),
    new THREE.Vector2(0.165, -0.24),
    new THREE.Vector2(0.185, -0.20),
    new THREE.Vector2(0.155, -0.17),
    new THREE.Vector2(0.185, -0.14),
    new THREE.Vector2(0.155, -0.11),
    new THREE.Vector2(0.19, -0.07),
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.01, 0.0),
  ];
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
}

export function buildHead(g: AvatarGenome): AvatarHead {
  const maps = getProceduralMaps();
  const spec = SPECS[g.type];
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);

  // Teinte optique calibrée (précise et lisible, jamais criarde ni cramée en blanc).
  const optic = new THREE.Color().setHSL(g.hue, 0.82, 0.6);

  // ---------- Matériaux PBR industriels ----------
  const chassisM = new THREE.MeshPhysicalMaterial({
    color: spec.ceramicTint,
    metalness: 0.34,
    roughness: 0.46 + g.wear * 0.07,
    clearcoat: 0.28,
    clearcoatRoughness: 0.36,
    bumpMap: maps.ceramicBump,
    bumpScale: 0.0045,
  });

  const darkFrameM = new THREE.MeshStandardMaterial({
    color: 0x161922,
    metalness: 0.58,
    roughness: 0.5,
    bumpMap: maps.ceramicBump,
    bumpScale: 0.003,
  });

  const brushedMetalM = new THREE.MeshStandardMaterial({
    color: g.metal,
    metalness: 0.96,
    roughness: 0.24 + g.wear * 0.09,
    bumpMap: maps.brushedBump,
    bumpScale: 0.007,
    roughnessMap: maps.brushedRough,
  });

  const satinTitaniumM = new THREE.MeshStandardMaterial({
    color: g.type === "intendant" ? g.metal : 0x8690a3,
    metalness: 0.92,
    roughness: g.type === "intendant" ? 0.22 : 0.3,
    bumpMap: maps.brushedBump,
    bumpScale: 0.005,
    roughnessMap: maps.brushedRough,
  });

  const knurledM = new THREE.MeshStandardMaterial({
    color: g.metal,
    metalness: 0.94,
    roughness: 0.3,
    bumpMap: maps.knurlBump,
    bumpScale: 0.018,
  });

  const opticalVoidM = new THREE.MeshStandardMaterial({
    color: 0x050609,
    metalness: 0.2,
    roughness: 0.75,
  });

  const smokedGlassM = new THREE.MeshPhysicalMaterial({
    color: 0x0b0f1c,
    metalness: 0.06,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.96,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });

  const grilleM = new THREE.MeshStandardMaterial({
    map: maps.grilleColor,
    bumpMap: maps.grilleBump,
    bumpScale: 0.016,
    metalness: 0.58,
    roughness: 0.4,
  });

  const lit: THREE.MeshStandardMaterial[] = [];
  const glows: Array<{ sprite: THREE.Sprite; base: number }> = [];
  const ticks: Array<(t: number, dt: number, w: number) => void> = [];

  const makeLitMat = (intensity = 2.0) => {
    const m = new THREE.MeshStandardMaterial({
      color: optic.clone().multiplyScalar(0.45),
      emissive: optic.clone(),
      emissiveIntensity: intensity,
      roughness: 0.18,
      metalness: 0.08,
    });
    lit.push(m);
    return m;
  };

  const makeGlowSprite = (parent: THREE.Object3D, scale: number) => {
    const material = new THREE.SpriteMaterial({
      map: maps.glow,
      color: optic.clone(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.45,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.setScalar(scale);
    parent.add(sprite);
    glows.push({ sprite, base: scale });
    return sprite;
  };

  /** Assemblage optique Leica : fût moleté, baffle profond, anneau iris fin, pupille, verre saphir bombé. */
  function buildLens(opts: {
    parent: THREE.Object3D;
    x: number;
    y: number;
    z: number;
    radius: number;
    barrelDepth?: number;
    knurled?: boolean;
    glowScale?: number;
  }) {
    const { parent, x, y, z, radius, barrelDepth = 0.045, knurled = false } = opts;
    const gLens = new THREE.Group();
    gLens.position.set(x, y, z);
    parent.add(gLens);

    // Fût externe usiné
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.16, radius * 1.22, barrelDepth, 36),
      knurled ? knurledM : satinTitaniumM,
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = barrelDepth * 0.35;
    gLens.add(barrel);

    // Lunette biseautée en métal brossé
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.08, radius * 0.12, 14, 42), brushedMetalM);
    bezel.position.z = barrelDepth * 0.85;
    gLens.add(bezel);

    // Chambre optique noire profonde
    const well = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 0.72, barrelDepth * 0.9, 32), opticalVoidM);
    well.rotation.x = Math.PI / 2;
    well.position.z = barrelDepth * 0.35;
    gLens.add(well);

    // Anneau iris lumineux calibré (net, sans bavure blanche)
    const iris = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, radius * 0.135, 12, 36), makeLitMat(2.25));
    iris.position.z = barrelDepth * 0.64;
    gLens.add(iris);

    // Micro-pupille centrale discrète
    const core = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.24, 24), makeLitMat(1.4));
    core.position.z = barrelDepth * 0.56;
    gLens.add(core);

    // Verre saphir bombé devant l'optique (attrape le reflet net du studio)
    const crystal = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.98, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.34),
      smokedGlassM,
    );
    crystal.rotation.x = Math.PI / 2;
    crystal.position.z = barrelDepth * 0.45;
    gLens.add(crystal);

    // Halo subtil calibré
    const halo = makeGlowSprite(gLens, opts.glowScale ?? radius * 3.4);
    halo.position.z = barrelDepth + 0.02;

    return { group: gLens, iris, halo };
  }

  // ---------- 1. Châssis multi-pièces sculpté ----------
  const frontZ = spec.d / 2;

  // Noyau sombre interne (crée des lignes de joint nettes entre coque, face et menton)
  const coreBlock = new THREE.Mesh(
    chamferedBox(spec.w * 0.9, spec.h * 0.86, spec.d * 0.86, spec.r * 0.86, 0.04, 2),
    darkFrameM,
  );
  coreBlock.position.set(0, 0.03, -0.04);
  head.add(coreBlock);

  // Coque principale en céramique anodisée satinée
  const shellMain = new THREE.Mesh(
    chamferedBox(spec.w, spec.h * 0.8, spec.d * 0.88, spec.r, spec.bevel, 4),
    chassisM,
  );
  shellMain.position.set(0, 0.07, -0.02);
  head.add(shellMain);

  // Couronne supérieure intégrée (suit le rayon de la coque, sans effet « brique posée »)
  const browCap = new THREE.Mesh(
    chamferedBox(spec.w * 0.84, 0.11, spec.d * 0.7 + spec.hoodOffset, spec.r * 0.9, 0.032, 3),
    g.type === "sentinelle" ? darkFrameM : satinTitaniumM,
  );
  browCap.position.set(0, spec.h * 0.45, -0.01 + spec.hoodOffset * 0.45);
  head.add(browCap);

  // Liseré de séparation en métal du fournisseur (signature horlogère)
  const accentBand = new THREE.Mesh(
    bezelFrame(spec.w * 0.9, spec.h * 0.56, spec.r * 0.8, 0.022, 0.03, 0.008),
    brushedMetalM,
  );
  accentBand.position.set(0, 0.1, frontZ - 0.06);
  head.add(accentBand);

  // Bloc menton / mâchoire usinée en relief devant le noyau
  const jaw = new THREE.Mesh(
    chamferedBox(spec.jawW, spec.jawH, spec.d * 0.72, 0.095, 0.028, 3),
    g.type === "intendant" ? brushedMetalM : chassisM,
  );
  jaw.position.set(0, spec.jawY, 0.07);
  head.add(jaw);

  // Encadrement + matrice acoustique perforée Braun (affleurante devant le menton)
  const grilleW = spec.jawW * 0.58;
  const grilleH = 0.11;
  const grilleZ = 0.07 + spec.d * 0.36;
  const grilleFrame = new THREE.Mesh(
    bezelFrame(grilleW + 0.028, grilleH + 0.028, 0.036, 0.014, 0.022, 0.005),
    satinTitaniumM,
  );
  grilleFrame.position.set(0, spec.jawY + 0.004, grilleZ);
  head.add(grilleFrame);

  const grillePlate = new THREE.Mesh(new THREE.PlaneGeometry(grilleW, grilleH), grilleM);
  grillePlate.position.set(0, spec.jawY + 0.004, grilleZ + 0.008);
  head.add(grillePlate);

  // Micro-vis fraisées aux angles de la façade (précision horlogère)
  const screwGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.014, 6);
  screwGeo.rotateX(Math.PI / 2);
  const sx = spec.w * 0.37;
  for (const [x, y, z] of [
    [-sx, 0.33, frontZ - 0.035],
    [sx, 0.33, frontZ - 0.035],
    [-spec.jawW * 0.4, spec.jawY + 0.01, grilleZ - 0.006],
    [spec.jawW * 0.4, spec.jawY + 0.01, grilleZ - 0.006],
  ] as const) {
    const screw = new THREE.Mesh(screwGeo, brushedMetalM);
    screw.position.set(x, y, z);
    head.add(screw);
  }

  // ---------- 2. Baie optique encastrée ----------
  const bayZ = frontZ - 0.04;
  const bayBack = new THREE.Mesh(
    chamferedBox(spec.bayW, spec.bayH, 0.04, spec.bayR, 0.008, 2),
    opticalVoidM,
  );
  bayBack.position.set(0, spec.bayY, bayZ - 0.01);
  head.add(bayBack);

  const bayBezel = new THREE.Mesh(
    bezelFrame(spec.bayW + 0.048, spec.bayH + 0.048, spec.bayR + 0.02, 0.024, 0.045, 0.01),
    g.type === "intendant" || g.type === "oracle" ? brushedMetalM : satinTitaniumM,
  );
  bayBezel.position.set(0, spec.bayY, bayZ + 0.01);
  head.add(bayBezel);

  // ---------- 3. Optiques & pièces signature par archétype ----------
  let scannerBar: THREE.Mesh | null = null;
  let scannerHalo: THREE.Sprite | null = null;
  let turret: THREE.Group | null = null;
  let monocleBarrel: THREE.Group | null = null;

  if (g.type === "sentinelle") {
    // Visière blindée incurvée + barre scanner laser de précision derrière le verre fumé
    const rail = new THREE.Mesh(new THREE.BoxGeometry(spec.bayW * 0.86, 0.012, 0.008), darkFrameM);
    rail.position.set(0, spec.bayY, bayZ + 0.01);
    head.add(rail);

    // Graduations télémétriques discrètes
    const tickMat = makeLitMat(0.35);
    for (let i = -5; i <= 5; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.008, i % 5 === 0 ? 0.045 : 0.024, 0.004), tickMat);
      tick.position.set(i * 0.056, spec.bayY, bayZ + 0.012);
      head.add(tick);
    }

    scannerBar = new THREE.Mesh(chamferedBox(0.11, 0.036, 0.016, 0.014, 0.005, 2), makeLitMat(2.2));
    scannerBar.position.set(0, spec.bayY, bayZ + 0.02);
    head.add(scannerBar);
    scannerHalo = makeGlowSprite(head, 0.34);
    scannerHalo.position.set(0, spec.bayY, bayZ + 0.055);

    // Vitre de visière saphir fumée devant toute la baie
    const visorGlass = new THREE.Mesh(chamferedBox(spec.bayW - 0.01, spec.bayH - 0.01, 0.018, spec.bayR, 0.006, 2), smokedGlassM);
    visorGlass.position.set(0, spec.bayY, bayZ + 0.035);
    head.add(visorGlass);
  } else if (g.type === "artificier") {
    // Instrument asymétrique : capteur gauche net + téléobjectif moleté multi-bagues à droite
    buildLens({ parent: head, x: -0.165, y: spec.bayY, z: bayZ + 0.01, radius: 0.068, barrelDepth: 0.042 });

    monocleBarrel = new THREE.Group();
    monocleBarrel.position.set(0.155, spec.bayY, bayZ + 0.005);
    head.add(monocleBarrel);

    let z = 0;
    for (const [r, len, knurl] of [[0.105, 0.045, true], [0.092, 0.042, false], [0.08, 0.038, true]] as const) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.03, len, 40), knurl ? knurledM : satinTitaniumM);
      ring.rotation.x = Math.PI / 2;
      ring.position.z = z + len / 2;
      monocleBarrel.add(ring);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(r, 0.007, 10, 40), brushedMetalM);
      lip.position.z = z + len;
      monocleBarrel.add(lip);
      z += len;
    }
    buildLens({ parent: monocleBarrel, x: 0, y: 0, z: z - 0.022, radius: 0.068, barrelDepth: 0.032, glowScale: 0.28 });
  } else if (g.type === "oracle") {
    // Tri-optique géométrique + double astrolabe horloger en lévitation au-dessus du crâne
    buildLens({ parent: head, x: 0, y: spec.bayY + 0.075, z: bayZ + 0.012, radius: 0.068, barrelDepth: 0.045, knurled: true });
    buildLens({ parent: head, x: -0.125, y: spec.bayY - 0.065, z: bayZ + 0.012, radius: 0.044, barrelDepth: 0.036, glowScale: 0.16 });
    buildLens({ parent: head, x: 0.125, y: spec.bayY - 0.065, z: bayZ + 0.012, radius: 0.044, barrelDepth: 0.036, glowScale: 0.16 });

    const astrolabe = new THREE.Group();
    astrolabe.position.set(0, 0.72, -0.02);
    root.add(astrolabe);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.011, 14, 72), brushedMetalM);
    outerRing.rotation.x = Math.PI / 2 - 0.28;
    astrolabe.add(outerRing);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.007, 12, 64), makeLitMat(1.4));
    innerRing.rotation.x = Math.PI / 2 + 0.22;
    astrolabe.add(innerRing);
    ticks.push((t, dt, w) => {
      astrolabe.position.y = 0.72 + Math.sin(t * 1.2) * 0.02;
      outerRing.rotation.z += dt * (0.28 + w * 1.6);
      innerRing.rotation.z -= dt * (0.45 + w * 2.4);
    });
  } else if (g.type === "archiviste") {
    // Optique stéréo + tourelle rotative de 3 micro-lentilles sur la tempe gauche
    buildLens({ parent: head, x: -0.165, y: spec.bayY, z: bayZ + 0.012, radius: 0.076, barrelDepth: 0.046, knurled: true });
    buildLens({ parent: head, x: 0.165, y: spec.bayY, z: bayZ + 0.012, radius: 0.076, barrelDepth: 0.046, knurled: true });

    // Pont optique gravé entre les deux lentilles
    const bridge = new THREE.Mesh(chamferedBox(0.12, 0.042, 0.03, 0.012, 0.006, 2), brushedMetalM);
    bridge.position.set(0, spec.bayY, bayZ + 0.026);
    head.add(bridge);

    // Tourelle d'analyse latérale (barillet de 3 objectifs rotatif)
    turret = new THREE.Group();
    turret.position.set(-0.37, spec.bayY + 0.01, bayZ + 0.025);
    turret.rotation.y = -0.35;
    head.add(turret);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.03, 32), darkFrameM);
    hub.rotation.x = Math.PI / 2;
    turret.add(hub);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      buildLens({ parent: turret, x: Math.cos(a) * 0.046, y: Math.sin(a) * 0.046, z: 0.012, radius: 0.026, barrelDepth: 0.028, glowScale: 0.1 });
    }
    ticks.push((_t, dt, w) => { if (turret) turret.rotation.z += dt * (0.12 + w * 1.8); });
  } else if (g.type === "logisticien") {
    // Capteurs barres horizontaux + mât gyroscopique horloger latéral
    const leftBar = new THREE.Mesh(chamferedBox(0.2, 0.056, 0.022, 0.02, 0.006, 2), makeLitMat(1.7));
    leftBar.position.set(-0.155, spec.bayY, bayZ + 0.02);
    head.add(leftBar);
    const rightBar = new THREE.Mesh(chamferedBox(0.2, 0.056, 0.022, 0.02, 0.006, 2), makeLitMat(1.7));
    rightBar.position.set(0.155, spec.bayY, bayZ + 0.02);
    head.add(rightBar);
    makeGlowSprite(head, 0.26).position.set(-0.155, spec.bayY, bayZ + 0.045);
    makeGlowSprite(head, 0.26).position.set(0.155, spec.bayY, bayZ + 0.045);
    const visorGlass = new THREE.Mesh(chamferedBox(spec.bayW - 0.01, spec.bayH - 0.01, 0.016, spec.bayR, 0.005, 2), smokedGlassM);
    visorGlass.position.set(0, spec.bayY, bayZ + 0.036);
    head.add(visorGlass);

    // Mât gyroscope usiné à droite
    const mast = new THREE.Group();
    mast.position.set(spec.earX + 0.05, 0.14, -0.02);
    head.add(mast);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.36, 16), satinTitaniumM);
    rod.position.y = 0.18;
    mast.add(rod);
    const gyro = new THREE.Group();
    gyro.position.y = 0.4;
    mast.add(gyro);
    const r0 = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 12, 42), brushedMetalM);
    r0.rotation.x = 0.35;
    gyro.add(r0);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 12, 36), satinTitaniumM);
    r1.rotation.x = 1.15;
    gyro.add(r1);
    const gyroCore = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), makeLitMat(1.8));
    gyro.add(gyroCore);
    ticks.push((_t, dt, w) => { r0.rotation.y += dt * (0.7 + w * 3.8); r1.rotation.z += dt * (1.0 + w * 4.5); });
  } else if (g.type === "intendant") {
    // Leica rangefinder asymétrique élégant : optique principale + viseur secondaire
    buildLens({ parent: head, x: -0.135, y: spec.bayY, z: bayZ + 0.014, radius: 0.082, barrelDepth: 0.052, knurled: true });
    buildLens({ parent: head, x: 0.15, y: spec.bayY + 0.008, z: bayZ + 0.012, radius: 0.056, barrelDepth: 0.038, glowScale: 0.2 });
  } else {
    // Novice : paire symétrique épurée façon Dieter Rams
    buildLens({ parent: head, x: -0.155, y: spec.bayY, z: bayZ + 0.012, radius: 0.072, barrelDepth: 0.044, knurled: true });
    buildLens({ parent: head, x: 0.155, y: spec.bayY, z: bayZ + 0.012, radius: 0.072, barrelDepth: 0.044, knurled: true });
  }

  // ---------- 4. Couronnes latérales (engrenage Cogitator encastré type couronne de montre) ----------
  const ears = [-1, 1].map((side) => {
    const housing = new THREE.Group();
    housing.position.set(side * spec.earX, 0.04, -0.02);
    housing.rotation.y = (side * Math.PI) / 2;
    head.add(housing);

    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.165, 0.05, 36), darkFrameM);
    flange.rotation.x = Math.PI / 2;
    housing.add(flange);

    const gear = new THREE.Mesh(gearGeometry(g.teeth, 0.098, 0.128, 0.044, 0.042), brushedMetalM);
    gear.position.z = 0.022;
    housing.add(gear);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.055, 24), knurledM);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.026;
    housing.add(cap);

    const jewel = new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), makeLitMat(1.4));
    jewel.position.z = 0.055;
    housing.add(jewel);
    return gear;
  });

  // ---------- 5. Crête supérieure usinée + barre de LEDs compétences (style OP-1) ----------
  const crestBaseY = spec.h * 0.51;
  const crestBar = new THREE.Mesh(chamferedBox(0.088, 0.06, spec.d * 0.62, 0.026, 0.012, 2), darkFrameM);
  crestBar.position.set(0, crestBaseY, -0.02);
  head.add(crestBar);

  const crestTrim = new THREE.Mesh(chamferedBox(0.096, 0.02, spec.d * 0.64, 0.026, 0.005, 2), brushedMetalM);
  crestTrim.position.set(0, crestBaseY - 0.015, -0.02);
  head.add(crestTrim);

  const leds: Array<{ material: THREE.MeshStandardMaterial; halo: THREE.Sprite; i: number }> = [];
  for (let i = 0; i < g.leds; i++) {
    const tPos = g.leds === 1 ? 0.5 : i / (g.leds - 1);
    const z = 0.16 - tPos * 0.36;
    const material = new THREE.MeshStandardMaterial({
      color: optic.clone().multiplyScalar(0.3),
      emissive: optic.clone(),
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });
    const led = new THREE.Mesh(chamferedBox(0.044, 0.018, 0.028, 0.006, 0.003, 1), material);
    led.position.set(0, crestBaseY + 0.032, z);
    head.add(led);
    const halo = makeGlowSprite(head, 0.1);
    halo.position.set(0, crestBaseY + 0.042, z);
    leds.push({ material, halo, i });
  }

  // ---------- 6. Antennes coaxiales de sous-agents ----------
  const tips: Array<{ material: THREE.MeshStandardMaterial; halo: THREE.Sprite; k: number }> = [];
  for (let k = 0; k < g.antennas; k++) {
    const x = (k - (g.antennas - 1) / 2) * 0.17;
    const antenna = new THREE.Group();
    antenna.position.set(x, spec.h * 0.44, -spec.d * 0.36);
    antenna.rotation.set(-0.42, 0, -x * 0.9);
    head.add(antenna);

    const socketCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.036, 20), knurledM);
    antenna.add(socketCollar);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.011, 0.32, 12), satinTitaniumM);
    mast.position.y = 0.16;
    antenna.add(mast);
    const material = new THREE.MeshStandardMaterial({
      color: optic.clone().multiplyScalar(0.35),
      emissive: optic.clone(),
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), material);
    tip.position.y = 0.325;
    antenna.add(tip);
    const halo = makeGlowSprite(antenna, 0.12);
    halo.position.y = 0.325;
    tips.push({ material, halo, k });
  }

  // ---------- 7. Cou tourné & socle mécanique (finition buste de studio) ----------
  const neck = new THREE.Mesh(neckColumnGeometry(), darkFrameM);
  neck.position.set(0, -0.42, -0.02);
  root.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.026, 14, 48), brushedMetalM);
  collar.position.set(0, -0.5, -0.02);
  collar.rotation.x = Math.PI / 2;
  root.add(collar);

  const knurlCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.055, 36), knurledM);
  knurlCollar.position.set(0, -0.57, -0.02);
  root.add(knurlCollar);

  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.28, 14), satinTitaniumM);
    strut.position.set(side * 0.2, -0.57, -0.1);
    strut.rotation.z = side * 0.34;
    root.add(strut);
  }

  // Subtile lueur locale projetée par les optiques sur le chanfrein de la baie
  const faceLight = new THREE.PointLight(optic.clone(), 0.25, 1.0, 1.5);
  faceLight.position.set(0, spec.bayY, frontZ + 0.22);
  head.add(faceLight);

  // ---------- Animation ----------
  const tint = new THREE.Color();
  const sharedTextures = new Set<THREE.Texture>(Object.values(maps));

  function update(t: number, dt: number, s: AvatarState) {
    const w = s.work;
    const e = s.err;
    tint.copy(optic).lerp(RED, e);
    const flicker = e > 0.5 && Math.random() < 0.12 ? 0.25 : 1;
    const pulse = (0.88 + 0.12 * Math.sin(t * 1.5) + w * (0.35 + 0.15 * Math.sin(t * 10))) * flicker;
    const level = Math.max(0.35, Math.min(1.5, pulse));

    for (const m of lit) {
      m.emissive.copy(tint);
      m.emissiveIntensity = 1.45 * level;
    }
    for (const { sprite, base } of glows) {
      sprite.material.color.copy(tint);
      sprite.material.opacity = Math.min(0.62, (0.24 + 0.22 * pulse) * flicker);
      sprite.scale.setScalar(base * (0.85 + 0.2 * pulse));
    }
    faceLight.color.copy(tint);
    faceLight.intensity = (0.2 + w * 0.55) * flicker;

    for (const { material, halo, i } of leds) {
      const chase = w > 0.05 ? Math.max(0, Math.sin(t * 7 - i * 0.9)) : 0;
      const b = 0.4 + 0.15 * Math.sin(t * 1.2 + i) + w * chase * 1.1;
      material.emissive.copy(tint);
      material.emissiveIntensity = b * 1.3;
      halo.material.color.copy(tint);
      halo.material.opacity = Math.min(0.55, b * 0.45);
    }
    for (const { material, halo, k } of tips) {
      const on = w > 0.05 ? (Math.sin(t * 6 + k * 2) > 0 ? 1.2 : 0.35) : 0.55 + 0.25 * Math.sin(t * 1.4 + k);
      material.emissive.copy(tint);
      material.emissiveIntensity = on * 1.4;
      halo.material.color.copy(tint);
      halo.material.opacity = Math.min(0.55, on * 0.45);
    }

    ears.forEach((gear, i) => { gear.rotation.z += dt * (0.18 + w * 2.8) * (i ? 1 : -1); });

    if (scannerBar && scannerHalo) {
      const x = 0.25 * Math.sin(t * (0.85 + w * 2.8));
      scannerBar.position.x = x;
      scannerHalo.position.x = x;
    }
    if (monocleBarrel) {
      monocleBarrel.scale.z = 1 + w * 0.28 * (0.5 + 0.5 * Math.sin(t * 2.2));
    }

    const twitch = e > 0.5 && Math.random() < 0.05 ? (Math.random() - 0.5) * 0.1 : 0;
    head.rotation.x = 0.025 * Math.sin(t * 0.7) + w * 0.018 * Math.sin(t * 4.1) + twitch;
    head.rotation.z = 0.02 * Math.sin(t * 0.5) + twitch * 0.5;
    for (const tick of ticks) tick(t, dt, w);
  }

  function dispose() {
    const disposedMats = new Set<THREE.Material>();
    const disposedGeos = new Set<THREE.BufferGeometry>();
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        disposedGeos.add(mesh.geometry);
        mesh.geometry.dispose();
      }
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (material) {
        for (const m of Array.isArray(material) ? material : [material]) {
          if (disposedMats.has(m)) continue;
          disposedMats.add(m);
          // Ne jamais libérer les textures procédurales partagées du cache global.
          const std = m as THREE.MeshStandardMaterial;
          if (std.map && !sharedTextures.has(std.map)) std.map.dispose();
          m.dispose();
        }
      }
    });
  }

  return { root, update, dispose };
}
