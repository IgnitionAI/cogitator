import * as THREE from "three";

import type { AvatarGenome, AvatarType } from "./genome";
import { getProceduralMaps } from "./materials";

export interface HeadState {
  work: number;
  err: number;
}

export interface HeadRig {
  root: THREE.Group;
  update(t: number, dt: number, state: HeadState): void;
  dispose(): void;
}

interface OpticColors {
  base: THREE.Color;
  ring: THREE.Color;
  halo: THREE.Color;
}

interface SkitariiSpec {
  headgear: "ranger-hood" | "enginseer-hood" | "magos-cowl" | "vanguard-helm" | "sicarian-helm";
  clothColor: number;
  clothSheen: number;
  ironColor: number;
  opticColor: number;
  haloCog: boolean;
  puritySeals: number;
}

const SPECS: Record<AvatarType, SkitariiSpec> = {
  // Skitarii Marshal — classic Mars crimson Ranger hood, brass Opus Machina cog-halo, electric cyan bionic goggles
  intendant: {
    headgear: "ranger-hood",
    clothColor: 0x7d141a,
    clothSheen: 0xba2b32,
    ironColor: 0x525a68,
    opticColor: 0x22e8ff,
    haloCog: true,
    puritySeals: 1,
  },
  // Tech-Priest Enginseer — pulled-back forge crimson hood over riveted cybernetic skull, huge forge-amber telescopic optic + servo-probe
  artificier: {
    headgear: "enginseer-hood",
    clothColor: 0x741418,
    clothSheen: 0xb22a30,
    ironColor: 0x5a6272,
    opticColor: 0xff7e1a,
    haloCog: false,
    puritySeals: 1,
  },
  // Skitarii Vanguard Alpha — crested iron sallet helmet, deep recessed crimson visor scanner, rad-filter canisters
  sentinelle: {
    headgear: "vanguard-helm",
    clothColor: 0x7a141a,
    clothSheen: 0xb52930,
    ironColor: 0x5d6678,
    opticColor: 0xff2824,
    haloCog: false,
    puritySeals: 1,
  },
  // Tech-Priest Dominus / Seer — tall crimson-plum Magos cowl, pale steel mask, tri-ocular arcane emerald-cyan optics, floating twin cog-halo
  oracle: {
    headgear: "magos-cowl",
    clothColor: 0x671220,
    clothSheen: 0xa42b44,
    ironColor: 0x646d80,
    opticColor: 0x18ffb8,
    haloCog: true,
    puritySeals: 2,
  },
  // Skitarii Ranger Marksman / Lexmechanic — deep Mars crimson Ranger hood, brass sniper scope, temple loupe turret, twin purity seals
  archiviste: {
    headgear: "ranger-hood",
    clothColor: 0x82161d,
    clothSheen: 0xc03038,
    ironColor: 0x525b6a,
    opticColor: 0x26e6ff,
    haloCog: false,
    puritySeals: 2,
  },
  // Skitarii Enhanced Data-Tether / Sicarian — domed gunmetal & brass combat helm, ice-cyan dual visor slits, dorsal radar mast
  logisticien: {
    headgear: "sicarian-helm",
    clothColor: 0x76141a,
    clothSheen: 0xb02a30,
    ironColor: 0x596274,
    opticColor: 0x30dcff,
    haloCog: false,
    puritySeals: 1,
  },
  // Skitarii Ranger Initiate — iconic Mars crimson Ranger hood, iron gas-mask, bright electric-cyan Ranger goggles
  novice: {
    headgear: "ranger-hood",
    clothColor: 0x86171e,
    clothSheen: 0xc4343c,
    ironColor: 0x545d6c,
    opticColor: 0x24e6ff,
    haloCog: false,
    puritySeals: 1,
  },
};

/** Precision machined Opus Machina gear with crisp trapezoidal Mechanicus teeth. */
export function gearGeometry(teeth: number, rootRadius: number, tipRadius: number, holeRadius: number, depth: number) {
  const segments = teeth * 20;
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const wave = Math.cos(teeth * angle);
    const radius = THREE.MathUtils.lerp(rootRadius, tipRadius, THREE.MathUtils.smoothstep(wave, -0.08, 0.34));
    points.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }
  const shape = new THREE.Shape(points);
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.22,
    bevelSize: (tipRadius - rootRadius) * 0.16,
    bevelSegments: 2,
    curveSegments: 16,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/**
 * Sculpted Gothic Skitarii Ranger / Magos cowl mesh:
 * wide overhanging front arch framing the shadowed cybernetic mask, organic side folds,
 * dark shadowed lining, and crisp narrow Opus Machina cog-tooth border.
 */
function buildSculptedHood(
  clothMat: THREE.Material,
  innerClothMat: THREE.Material,
  trimMat: THREE.Material,
  pipingMat: THREE.Material,
  opts: { tall?: boolean; pulledBack?: boolean },
): THREE.Group {
  const group = new THREE.Group();
  const uSteps = 44;
  const vSteps = 22;
  const peakHeight = opts.tall ? 0.23 : 0.15;
  const widthScale = opts.tall ? 0.96 : 1.03;
  const heightScale = opts.tall ? 1.08 : 1.0;
  const frontPull = opts.pulledBack ? -0.22 : 0.0;

  const evalPoint = (u: number, v: number, inset: number): THREE.Vector3 => {
    // Horseshoe arch: theta = 0 at top center brow peak, ±0.74π at lower cheek/collar hems
    const theta = (u - 0.5) * Math.PI * 1.48;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Subtle Gothic hood point at the center apex (strongest at the front brow, softening backward)
    const peak = Math.pow(Math.max(0, cosT), 3.6) * peakHeight * (1 - 0.45 * v);
    // Lower cheeks flare gently outward to drape over the armored gorget/pauldrons
    const flare = Math.pow(Math.max(0, -cosT), 1.5) * 0.14 * (1 - 0.55 * v);

    // TRUE HOOD PROFILE: wide & open at v=0 (front face rim = 0.95), slightly fuller over crown (~1.04), closing smoothly to rear tail (0.10)
    const profile = 0.95 * Math.cos(Math.pow(v, 1.42) * Math.PI * 0.47) + Math.sin(v * Math.PI) * 0.14;
    const rX = (0.61 * profile + flare - inset) * widthScale;
    const rY = (0.62 * profile + peak * 0.36 - inset) * heightScale;

    // Gentle organic wool drapery folds along the cheeks
    const fold = Math.sin(theta * 5.0 + v * 3.2) * 0.018 * Math.sin(v * Math.PI) * (0.3 + 0.7 * Math.abs(sinT));

    const x = sinT * Math.max(0.05, rX + fold);
    const y = 0.12 + cosT * Math.max(0.05, rY + fold * 0.35) + peak * 0.52 - Math.pow(v, 1.6) * 0.07;
    // Dramatic brow overhang casting shadow over the glowing bionic optics
    const frontZ = 0.38 + frontPull + Math.pow(Math.max(0, cosT), 1.5) * (opts.pulledBack ? 0.14 : 0.30);
    const backZ = -0.74;
    const z = THREE.MathUtils.lerp(frontZ, backZ, Math.pow(v, 0.94)) + inset * 0.3;
    return new THREE.Vector3(x, y, z);
  };

  const makeLoft = (vMin: number, vMax: number, vSegs: number, inset: number, flip: boolean) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let iv = 0; iv <= vSegs; iv++) {
      const vt = iv / vSegs;
      const v = THREE.MathUtils.lerp(vMin, vMax, vt);
      for (let iu = 0; iu <= uSteps; iu++) {
        const u = iu / uSteps;
        const p = evalPoint(u, v, inset);
        positions.push(p.x, p.y, p.z);
        uvs.push(u, vt);
      }
    }
    const stride = uSteps + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSteps; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (flip) {
          indices.push(a, c, b, b, c, d);
        } else {
          indices.push(a, b, c, b, d, c);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  // Outer Mars crimson twill cloth shell
  group.add(new THREE.Mesh(makeLoft(0, 1, vSteps, 0, false), clothMat));
  // Dark shadowed inner hood lining
  group.add(new THREE.Mesh(makeLoft(0, 0.94, 14, 0.036, true), innerClothMat));
  // Crisp narrow Opus Machina cog-tooth embroidered hem band along the front edge
  group.add(new THREE.Mesh(makeLoft(0, 0.13, 6, -0.008, false), trimMat));

  // Fine rolled antique-gold/ivory piping along the front arch lip
  const rimPts: THREE.Vector3[] = [];
  for (let iu = 0; iu <= 32; iu++) {
    rimPts.push(evalPoint(iu / 32, 0.0, 0.012));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 44, 0.018, 10, false), pipingMat));

  return group;
}

/**
 * Iconic Skitarii Vanguard domed iron sallet helmet with recessed front visor cavity,
 * tall curved brass dorsal crest, riveted brow band, and sloped armored cheek guards.
 */
function buildVanguardHelmet(
  ironMat: THREE.Material,
  darkIronMat: THREE.Material,
  trimMat: THREE.Material,
  opts: { tallCrest: boolean },
): THREE.Group {
  const g = new THREE.Group();

  // Sculpted sallet dome with flattened front visor face so the glowing scanner/slits sit proud & unobstructed
  const domeGeo = new THREE.SphereGeometry(0.58, 36, 28);
  const pos = domeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    z *= 1.08;
    x *= 0.96;
    // Flare the lower rear nape guard outward
    if (y < -0.1 && z < 0.05) {
      const flare = Math.min(1, (-y - 0.1) * 1.9);
      z -= flare * 0.14;
      x *= 1 + flare * 0.14;
    }
    // Recess the front face below the brow band (y < 0.12) so the armored visor & gas-mask mount cleanly in front
    if (z > 0.24 && y < 0.14) {
      const blend = Math.min(1, (0.14 - y) * 5.0);
      z = THREE.MathUtils.lerp(z, Math.min(z, 0.42), blend);
    }
    pos.setXYZ(i, x, y, z);
  }
  domeGeo.computeVertexNormals();
  const dome = new THREE.Mesh(domeGeo, ironMat);
  dome.position.set(0, 0.16, -0.04);
  g.add(dome);

  // Heavy riveted brass brow guard overhanging the visor slot
  const browBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.585, 0.595, 0.10, 32, 1, true, -Math.PI * 0.62, Math.PI * 1.24),
    trimMat,
  );
  browBand.position.set(0, 0.30, 0.01);
  browBand.scale.set(0.96, 1, 1.05);
  g.add(browBand);

  // 7 steel brow rivets
  const rivetGeo = new THREE.SphereGeometry(0.016, 10, 8);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.24;
    const rv = new THREE.Mesh(rivetGeo, darkIronMat);
    rv.position.set(Math.sin(a) * 0.568, 0.30, 0.01 + Math.cos(a) * 0.628);
    g.add(rv);
  }

  // Tall curved Vanguard dorsal crest fin (or low armored ridge on Sicarian)
  const crestShape = new THREE.Shape();
  if (opts.tallCrest) {
    crestShape.moveTo(0.54, 0.34);
    crestShape.quadraticCurveTo(0.44, 0.85, 0.02, 0.98);
    crestShape.quadraticCurveTo(-0.46, 0.94, -0.66, 0.52);
    crestShape.lineTo(-0.54, 0.42);
    crestShape.quadraticCurveTo(-0.26, 0.70, 0.02, 0.72);
    crestShape.quadraticCurveTo(0.30, 0.68, 0.43, 0.34);
    crestShape.closePath();
  } else {
    crestShape.moveTo(0.46, 0.36);
    crestShape.quadraticCurveTo(0.26, 0.77, -0.04, 0.81);
    crestShape.quadraticCurveTo(-0.42, 0.77, -0.60, 0.42);
    crestShape.lineTo(-0.50, 0.36);
    crestShape.quadraticCurveTo(-0.22, 0.66, -0.02, 0.68);
    crestShape.quadraticCurveTo(0.24, 0.64, 0.36, 0.36);
    crestShape.closePath();
  }
  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  crestGeo.translate(0, 0, -0.026);
  crestGeo.rotateY(-Math.PI / 2);
  const crest = new THREE.Mesh(crestGeo, trimMat);
  crest.position.set(0, 0.04, 0.0);
  g.add(crest);

  const innerCrest = new THREE.Mesh(crestGeo, darkIronMat);
  innerCrest.position.set(0, 0.04, 0.0);
  innerCrest.scale.set(1.25, 0.92, 0.92);
  g.add(innerCrest);

  // Sloped armored cheek plates angling down around the visor & vocoder
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.40, 0.34), ironMat);
    cheek.position.set(side * 0.44, -0.02, 0.26);
    cheek.rotation.set(0.1, side * 0.48, side * -0.15);
    g.add(cheek);

    const cheekTrim = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.39, 0.35), trimMat);
    cheekTrim.position.set(side * 0.38, -0.02, 0.29);
    cheekTrim.rotation.set(0.1, side * 0.48, side * -0.15);
    g.add(cheekTrim);
  }

  return g;
}

/** Stepped telescopic Mechanicus bionic camera-lens assembly (knurled brass barrel, electric glowing iris, domed crystal). */
function buildBionicOptic(
  radius: number,
  depth: number,
  barrelMat: THREE.Material,
  darkMat: THREE.Material,
  glowMat: THREE.MeshStandardMaterial,
  coreMat: THREE.MeshBasicMaterial,
  glassMat: THREE.Material,
  haloMat: THREE.SpriteMaterial,
): THREE.Group {
  const g = new THREE.Group();

  // Riveted mounting collar
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.32, radius * 1.42, depth * 0.34, 24), darkMat);
  flange.rotation.x = Math.PI / 2;
  flange.position.z = depth * 0.14;
  g.add(flange);

  // Knurled stepped brass barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.12, radius * 1.24, depth * 0.72, 28), barrelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = depth * 0.5;
  g.add(barrel);

  // Front beveled lens lip
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.04, radius * 0.125, 14, 32), barrelMat);
  bezel.position.z = depth * 0.86;
  g.add(bezel);

  // Deep optical well
  const well = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.94, 24), darkMat);
  well.position.z = depth * 0.74;
  g.add(well);

  // Electric glowing bionic lens disc + crisp bright iris ring + center glint
  const lensCore = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.78, 24), glowMat);
  lensCore.position.z = depth * 0.80;
  g.add(lensCore);

  const iris = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, radius * 0.085, 10, 28), coreMat);
  iris.position.z = depth * 0.84;
  g.add(iris);

  const hotspot = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.26, 18), coreMat);
  hotspot.position.z = depth * 0.855;
  g.add(hotspot);

  // Thin clear crystal dome catching subtle studio glint without dimming the glowing optic
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.92, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.38), glassMat);
  dome.rotation.x = Math.PI / 2;
  dome.position.z = depth * 0.66;
  g.add(dome);

  // Crisp bionic lens bloom sprite
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(radius * 4.2, radius * 4.2, 1);
  halo.position.z = depth * 0.98;
  g.add(halo);

  return g;
}

/** Faceted iron Skitarii gas-mask respirator snout with proud vertical brass louvres & corrugated cheek hoses. */
function buildVocoderMask(
  ironMat: THREE.Material,
  darkMat: THREE.Material,
  trimMat: THREE.Material,
  hoseMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Faceted armored muzzle housing
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.255, 0.28, 6), ironMat);
  snout.rotation.set(Math.PI / 2 + 0.16, Math.PI / 6, 0);
  snout.scale.set(1.16, 1.0, 0.88);
  snout.position.set(0, -0.20, 0.35);
  g.add(snout);

  // Pitch-black recessed acoustic chamber behind the vertical brass slats
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.165, 0.045), darkMat);
  chamber.position.set(0, -0.21, 0.47);
  chamber.rotation.x = 0.16;
  g.add(chamber);

  // Proud brass vocoder frame + 5 vertical respirator grille slats
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.028, 0.042), trimMat);
  topBar.position.set(0, -0.125, 0.495);
  topBar.rotation.x = 0.16;
  g.add(topBar);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.028, 0.042), trimMat);
  botBar.position.set(0, -0.295, 0.468);
  botBar.rotation.x = 0.16;
  g.add(botBar);

  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.165, 0.036), trimMat);
    slat.position.set(i * 0.052, -0.21, 0.492 - Math.abs(i) * 0.006);
    slat.rotation.x = 0.16;
    g.add(slat);
  }

  // Armored nose-bridge ridge rising between the bionic optics
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.22, 0.14), ironMat);
  bridge.position.set(0, -0.01, 0.36);
  bridge.rotation.x = -0.20;
  g.add(bridge);
  const bridgeRidge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.20, 0.032), trimMat);
  bridgeRidge.position.set(0, 0.0, 0.43);
  bridgeRidge.rotation.x = -0.20;
  g.add(bridgeRidge);

  // Twin circular cheek rad-filter canisters + corrugated black rebreather hoses looping into the armored gorget
  for (const side of [-1, 1]) {
    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.11, 20), trimMat);
    canister.position.set(side * 0.25, -0.20, 0.32);
    canister.rotation.set(Math.PI / 2 + 0.15, 0, side * -0.58);
    g.add(canister);

    const canisterCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 16), darkMat);
    canisterCap.position.set(side * 0.285, -0.205, 0.355);
    canisterCap.rotation.set(Math.PI / 2 + 0.15, 0, side * -0.58);
    g.add(canisterCap);

    // Corrugated breathing hose curving cleanly from canister into the solid armored chest gorget
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.26, -0.22, 0.32),
      new THREE.Vector3(side * 0.42, -0.33, 0.29),
      new THREE.Vector3(side * 0.44, -0.52, 0.21),
      new THREE.Vector3(side * 0.30, -0.66, 0.22),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 32, 0.056, 12, false), hoseMat);
    g.add(hose);

    // Brass compression ferrules at both ends of each hose
    const upperClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 16), trimMat);
    upperClamp.position.set(side * 0.32, -0.25, 0.31);
    upperClamp.rotation.z = side * 0.9;
    g.add(upperClamp);

    const lowerClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.084, 0.065, 16), trimMat);
    lowerClamp.position.set(side * 0.31, -0.64, 0.22);
    lowerClamp.rotation.z = side * -0.68;
    g.add(lowerClamp);
  }

  return g;
}

/** Solid armored Mechanicus chestplate/gorget + heavy draped Mars crimson shoulder mantle with cog-tooth hem. */
function buildGorgetMantle(
  clothMat: THREE.Material,
  trimTexMat: THREE.Material,
  ironMat: THREE.Material,
  trimMat: THREE.Material,
  darkMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Inner hydraulic neck cylinder
  const neckCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.40, 24), darkMat);
  neckCore.position.y = -0.48;
  g.add(neckCore);

  // Solid stepped armored gunmetal gorget & upper breastplate (closed bottom so zero hollow gaps)
  const gorgetPts = [
    new THREE.Vector2(0.01, -0.88),
    new THREE.Vector2(0.58, -0.88),
    new THREE.Vector2(0.62, -0.74),
    new THREE.Vector2(0.50, -0.60),
    new THREE.Vector2(0.46, -0.50),
    new THREE.Vector2(0.32, -0.44),
  ];
  const gorget = new THREE.Mesh(new THREE.LatheGeometry(gorgetPts, 32), ironMat);
  gorget.scale.set(1.04, 1, 0.86);
  g.add(gorget);

  // Brass rim ring around the armored gorget lip
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 12, 36), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.51;
  rim.scale.set(1.04, 0.88, 1);
  g.add(rim);

  // Heavy tailored Mars crimson shoulder mantle wrapping smoothly over rounded pauldrons and tucking cleanly underneath
  const mantlePts = [
    new THREE.Vector2(0.56, -0.88),
    new THREE.Vector2(0.76, -0.86),
    new THREE.Vector2(0.84, -0.78),
    new THREE.Vector2(0.78, -0.66),
    new THREE.Vector2(0.58, -0.56),
    new THREE.Vector2(0.45, -0.53),
  ];
  const mantle = new THREE.Mesh(new THREE.LatheGeometry(mantlePts, 36), clothMat);
  mantle.scale.set(1.06, 1, 0.84);
  g.add(mantle);

  // Narrow ivory-gold cog-tooth hem band wrapping cleanly along the lower mantle curve
  const hemPts = [
    new THREE.Vector2(0.765, -0.862),
    new THREE.Vector2(0.848, -0.782),
    new THREE.Vector2(0.812, -0.715),
  ];
  const hem = new THREE.Mesh(new THREE.LatheGeometry(hemPts, 36), trimTexMat);
  hem.scale.set(1.066, 1, 0.846);
  g.add(hem);

  // Central Opus Machina brass cog clasp mounted on the breastplate
  const clasp = new THREE.Mesh(gearGeometry(8, 0.088, 0.12, 0.044, 0.036), trimMat);
  clasp.position.set(0, -0.63, 0.46);
  clasp.rotation.x = -0.20;
  g.add(clasp);
  const claspCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.04, 16), darkMat);
  claspCenter.rotation.x = Math.PI / 2 - 0.20;
  claspCenter.position.set(0, -0.63, 0.464);
  g.add(claspCenter);

  return g;
}

/** Sculpted crimson wax purity seal with curved litany parchment strip. */
function buildPuritySeal(waxMat: THREE.Material, parchmentMat: THREE.Material, trimMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.024, 18), waxMat);
  wax.rotation.x = Math.PI / 2;
  g.add(wax);
  const stamp = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 18), trimMat);
  stamp.position.z = 0.012;
  g.add(stamp);

  const ribbonGeo = new THREE.PlaneGeometry(0.072, 0.24, 2, 12);
  const rPos = ribbonGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rPos.count; i++) {
    const y = rPos.getY(i);
    const t = (0.12 - y) / 0.24;
    rPos.setZ(i, Math.sin(t * Math.PI * 1.4) * 0.022 + t * 0.014);
    rPos.setX(i, rPos.getX(i) + Math.sin(t * Math.PI) * 0.012);
  }
  ribbonGeo.computeVertexNormals();
  const ribbon = new THREE.Mesh(ribbonGeo, parchmentMat);
  ribbon.position.set(0.004, -0.13, -0.004);
  g.add(ribbon);

  return g;
}

/** Builds a complete Warhammer 40K Adeptus Mechanicus Skitarii bust rig for the given agent genome. */
export function buildHead(genome: AvatarGenome): HeadRig {
  const spec = SPECS[genome.type];
  const maps = getProceduralMaps();
  const sharedTextures = new Set<THREE.Texture>(Object.values(maps));

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Vivid Mechanicus optic color (slight deterministic hue tint per agent while preserving iconic palette)
  const opticBase = new THREE.Color(spec.opticColor);
  const hsl = { h: 0, s: 0, l: 0 };
  opticBase.getHSL(hsl);
  const jitter = (genome.hue - 0.5) * 0.04;
  opticBase.setHSL((hsl.h + jitter + 1) % 1, Math.min(1.0, hsl.s + 0.05), Math.max(0.55, hsl.l));

  const colors: OpticColors = {
    base: opticBase,
    ring: opticBase.clone().lerp(new THREE.Color(0xffffff), 0.62),
    halo: opticBase.clone(),
  };
  const errColor = new THREE.Color(0xff1e1a);
  const errRing = new THREE.Color(0xffc8c0);

  const metalColor = new THREE.Color(genome.metal).lerp(new THREE.Color(0xd2a452), 0.36);

  const clothMat = new THREE.MeshPhysicalMaterial({
    color: spec.clothColor,
    roughness: 0.86,
    metalness: 0.04,
    sheen: 0.68,
    sheenRoughness: 0.60,
    sheenColor: new THREE.Color(spec.clothSheen),
    bumpMap: maps.clothBump,
    bumpScale: 0.018,
  });

  const innerClothMat = new THREE.MeshStandardMaterial({
    color: 0x120305,
    roughness: 0.96,
    metalness: 0.02,
  });

  const cogTrimTexMat = new THREE.MeshPhysicalMaterial({
    map: maps.cogTrimColor,
    bumpMap: maps.cogTrimBump,
    bumpScale: 0.014,
    roughness: 0.74,
    metalness: 0.14,
    sheen: 0.28,
    sheenColor: new THREE.Color(0xffe8c2),
  });

  const pipingMat = new THREE.MeshStandardMaterial({
    color: 0xcab68e,
    roughness: 0.48,
    metalness: 0.42,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: spec.ironColor,
    metalness: 0.84,
    roughness: 0.34 + genome.wear * 0.12,
    bumpMap: maps.weatheredBump,
    bumpScale: 0.01,
  });

  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    metalness: 0.72,
    roughness: 0.44,
    bumpMap: maps.weatheredBump,
    bumpScale: 0.008,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: metalColor,
    metalness: 0.92,
    roughness: 0.27 + genome.wear * 0.1,
    bumpMap: maps.brushedBump,
    bumpScale: 0.009,
    roughnessMap: maps.brushedRough,
  });

  const knurlMat = new THREE.MeshStandardMaterial({
    color: metalColor.clone().multiplyScalar(0.92),
    metalness: 0.94,
    roughness: 0.25,
    bumpMap: maps.knurlBump,
    bumpScale: 0.016,
  });

  const hoseMat = new THREE.MeshStandardMaterial({
    color: 0x262a33,
    metalness: 0.46,
    roughness: 0.44,
    bumpMap: maps.hoseBump,
    bumpScale: 0.038,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x142030,
    metalness: 0.05,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 0.95,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });

  const waxMat = new THREE.MeshStandardMaterial({
    color: 0x9c1620,
    roughness: 0.42,
    metalness: 0.08,
  });

  const parchmentMat = new THREE.MeshStandardMaterial({
    map: maps.parchmentColor,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // toneMapped: false keeps electric cyan / Martian red / forge-amber / emerald optics razor-vivid under ACESFilmic!
  const opticGlowMat = new THREE.MeshStandardMaterial({
    color: colors.base,
    emissive: colors.base,
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.05,
    toneMapped: false,
  });

  const opticCoreMat = new THREE.MeshBasicMaterial({ color: colors.ring, toneMapped: false });
  const haloMat = new THREE.SpriteMaterial({
    map: maps.glow,
    color: colors.halo,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

  const animatedGears: Array<{ mesh: THREE.Object3D; dir: number; speed: number }> = [];
  const leds: THREE.MeshStandardMaterial[] = [];
  let scanner: THREE.Group | null = null;
  let haloRings: THREE.Group | null = null;
  let servoProbe: THREE.Group | null = null;
  let radarMast: THREE.Group | null = null;

  // ── 1. Solid Armored Gorget & Heavy Draped Mars Crimson Shoulder Mantle ──
  body.add(buildGorgetMantle(clothMat, cogTrimTexMat, ironMat, trimMat, darkIronMat));

  // ── 2. Inner Cybernetic Cranium & Shadowed Faceplate Core ──
  const skullCore = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), darkIronMat);
  skullCore.scale.set(0.95, 1.05, 0.96);
  skullCore.position.set(0, 0.10, 0.02);
  body.add(skullCore);

  // Armored gunmetal skull-mask seated inside the hood/helmet shadow
  const faceMask = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.42, 8), ironMat);
  faceMask.scale.set(1.02, 1.0, 0.72);
  faceMask.position.set(0, 0.09, 0.20);
  body.add(faceMask);

  // Dark recessed orbital cavity so electric bionic lenses pop out of the shadow
  const socketCavity = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.12), darkIronMat);
  socketCavity.position.set(0, 0.16, 0.34);
  body.add(socketCavity);

  // ── 3. Gas-Mask Respirator Snout & Corrugated Rebreather Hoses ──
  body.add(buildVocoderMask(ironMat, darkIronMat, trimMat, hoseMat));

  // ── 4. Archetype Headgear (Sculpted Ranger Hood / Magos Cowl / Vanguard Sallet Helm) ──
  if (spec.headgear === "ranger-hood") {
    body.add(buildSculptedHood(clothMat, innerClothMat, cogTrimTexMat, pipingMat, { tall: false, pulledBack: false }));
  } else if (spec.headgear === "magos-cowl") {
    body.add(buildSculptedHood(clothMat, innerClothMat, cogTrimTexMat, pipingMat, { tall: true, pulledBack: false }));
  } else if (spec.headgear === "enginseer-hood") {
    body.add(buildSculptedHood(clothMat, innerClothMat, cogTrimTexMat, pipingMat, { tall: false, pulledBack: true }));
    const cyberBrow = new THREE.Mesh(new THREE.SphereGeometry(0.47, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.54), ironMat);
    cyberBrow.position.set(0, 0.16, 0.06);
    body.add(cyberBrow);
    const skullSeam = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.34, 0.50), trimMat);
    skullSeam.position.set(0, 0.46, 0.12);
    body.add(skullSeam);
    for (let i = -2; i <= 2; i++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.028, 8), trimMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(i * 0.11, 0.35, 0.44 - Math.abs(i) * 0.04);
      body.add(bolt);
    }
  } else if (spec.headgear === "vanguard-helm") {
    body.add(buildVanguardHelmet(ironMat, darkIronMat, trimMat, { tallCrest: true }));
  } else if (spec.headgear === "sicarian-helm") {
    body.add(buildVanguardHelmet(ironMat, darkIronMat, trimMat, { tallCrest: false }));
  }

  // ── 5. Archetype-Specific Bionic Optics & Iconic Mechanicus Augmetics ──
  if (genome.type === "sentinelle") {
    // Vanguard Alpha armored visor recessed cleanly on the front face (proud of the recessed helmet dome!)
    const visorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.16, 0.14), trimMat);
    visorFrame.position.set(0, 0.14, 0.47);
    body.add(visorFrame);
    const visorSlit = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.105, 0.15), darkIronMat);
    visorSlit.position.set(0, 0.14, 0.476);
    body.add(visorSlit);

    // Subtle targeting reticle graduation ticks
    for (let i = -3; i <= 3; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.008, i === 0 ? 0.075 : 0.042, 0.012), trimMat);
      tick.position.set(i * 0.076, 0.14, 0.553);
      body.add(tick);
    }

    // Vivid sweeping crimson laser scanner eye
    scanner = new THREE.Group();
    scanner.position.set(0, 0.14, 0.558);
    const scanBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.056, 0.02), opticGlowMat);
    scanner.add(scanBar);
    const scanCore = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.028, 0.024), opticCoreMat);
    scanner.add(scanCore);
    const scanHalo = new THREE.Sprite(haloMat);
    scanHalo.scale.set(0.54, 0.28, 1);
    scanHalo.position.z = 0.025;
    scanner.add(scanHalo);
    body.add(scanner);

    const visorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.11, 0.012), glassMat);
    visorGlass.position.set(0, 0.14, 0.568);
    body.add(visorGlass);
  } else if (genome.type === "logisticien") {
    // Sicarian / Data-Tether dual horizontal ice-cyan tactical visor slits proud of the helmet face
    const visorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.17, 0.14), darkIronMat);
    visorPlate.position.set(0, 0.14, 0.47);
    body.add(visorPlate);
    for (const side of [-1, 1]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.055), trimMat);
      frame.position.set(side * 0.16, 0.14, 0.525);
      body.add(frame);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.058, 0.06), opticGlowMat);
      slit.position.set(side * 0.16, 0.14, 0.532);
      body.add(slit);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.026, 0.064), opticCoreMat);
      core.position.set(side * 0.16, 0.14, 0.536);
      body.add(core);
      const h = new THREE.Sprite(haloMat);
      h.scale.set(0.42, 0.26, 1);
      h.position.set(side * 0.16, 0.14, 0.575);
      body.add(h);
    }

    // Tall Enhanced Data-Tether comms mast on the right side
    radarMast = new THREE.Group();
    radarMast.position.set(0.56, 0.34, -0.04);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.72, 10), trimMat);
    pole.position.y = 0.28;
    radarMast.add(pole);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.12, 16), knurlMat);
    coil.position.y = 0.06;
    radarMast.add(coil);
    const crossA = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.018), trimMat);
    crossA.position.y = 0.56;
    radarMast.add(crossA);
    const crossB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.018), trimMat);
    crossB.position.y = 0.46;
    radarMast.add(crossB);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), opticGlowMat);
    tip.position.y = 0.66;
    radarMast.add(tip);
    body.add(radarMast);
  } else if (genome.type === "artificier") {
    // Enginseer dramatic asymmetric multi-stage telescopic forge-amber optic (right) + stacked dual micro-optics (left) + servo-probe
    const bigOptic = buildBionicOptic(0.135, 0.24, knurlMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    bigOptic.position.set(0.165, 0.15, 0.36);
    body.add(bigOptic);

    const upperLeft = buildBionicOptic(0.075, 0.16, trimMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    upperLeft.position.set(-0.165, 0.20, 0.36);
    body.add(upperLeft);

    const lowerLeft = buildBionicOptic(0.055, 0.14, knurlMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    lowerLeft.position.set(-0.195, 0.05, 0.36);
    body.add(lowerLeft);

    // Articulated brass mini-mechadendrite optical servo-probe arching over the left shoulder
    servoProbe = new THREE.Group();
    servoProbe.position.set(-0.52, -0.32, -0.18);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.24, 0.32, -0.02),
      new THREE.Vector3(-0.18, 0.66, 0.14),
      new THREE.Vector3(-0.04, 0.78, 0.34),
    ]);
    servoProbe.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 28, 0.032, 10, false), hoseMat));
    const probeHead = buildBionicOptic(0.068, 0.12, trimMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    probeHead.position.set(-0.04, 0.78, 0.34);
    probeHead.rotation.set(0.12, 0.22, 0);
    servoProbe.add(probeHead);
    body.add(servoProbe);
  } else if (genome.type === "oracle") {
    // Tech-Priest Dominus Seer — tri-ocular arcane emerald-cyan lenses + floating counter-rotating brass astrolabe rings
    const topEye = buildBionicOptic(0.108, 0.17, knurlMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    topEye.position.set(0, 0.24, 0.37);
    body.add(topEye);
    for (const side of [-1, 1]) {
      const subEye = buildBionicOptic(0.072, 0.15, trimMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
      subEye.position.set(side * 0.165, 0.08, 0.36);
      body.add(subEye);
    }

    haloRings = new THREE.Group();
    haloRings.position.set(0, 0.99, -0.04);
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.018, 12, 48), trimMat);
    outer.rotation.x = Math.PI / 2 - 0.18;
    haloRings.add(outer);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 10, 36), opticGlowMat);
    inner.rotation.x = Math.PI / 2 + 0.24;
    haloRings.add(inner);
    body.add(haloRings);
  } else if (genome.type === "archiviste") {
    // Ranger Marksman / Lexmechanic — long stepped brass sniper scope + left bionic lens + temple loupe turret
    const scope = buildBionicOptic(0.11, 0.30, knurlMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    scope.position.set(0.16, 0.16, 0.35);
    body.add(scope);

    const leftOptic = buildBionicOptic(0.095, 0.16, trimMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
    leftOptic.position.set(-0.16, 0.16, 0.36);
    body.add(leftOptic);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.05), trimMat);
    bar.position.set(0, 0.16, 0.42);
    body.add(bar);

    const turret = new THREE.Group();
    turret.position.set(-0.42, 0.12, 0.34);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.032, 20), trimMat);
    disc.rotation.x = Math.PI / 2;
    turret.add(disc);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 12), darkIronMat);
      mini.rotation.x = Math.PI / 2;
      mini.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0.018);
      turret.add(mini);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), opticGlowMat);
      gl.position.set(Math.cos(a) * 0.052, Math.sin(a) * 0.052, 0.044);
      turret.add(gl);
    }
    body.add(turret);
    animatedGears.push({ mesh: turret, dir: 1, speed: 0.35 });
  } else {
    // Intendant (Skitarii Marshal) & Novice (Skitarii Ranger) — iconic electric-cyan twin bionic Ranger goggles
    const r = genome.type === "intendant" ? 0.112 : 0.104;
    const d = genome.type === "intendant" ? 0.19 : 0.16;
    for (const side of [-1, 1]) {
      const eye = buildBionicOptic(r, d, side > 0 ? knurlMat : trimMat, darkIronMat, opticGlowMat, opticCoreMat, glassMat, haloMat);
      eye.position.set(side * 0.168, 0.16, 0.36);
      body.add(eye);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.04), trimMat);
    bridge.position.set(0, 0.16, 0.42);
    body.add(bridge);
  }

  // ── 6. Dorsal Opus Machina Brass Cog-Halo (Intendant Marshal & Oracle Dominus) ──
  if (spec.haloCog) {
    const haloCog = new THREE.Mesh(gearGeometry(12, 0.66, 0.78, 0.54, 0.045), trimMat);
    haloCog.position.set(0, 0.22, -0.52);
    body.add(haloCog);
    animatedGears.push({ mesh: haloCog, dir: 1, speed: 0.16 });
  }

  // ── 7. Temple Brass Cogwheels (rotating horological ear-cogs on helmets & Enginseer) ──
  if (spec.headgear === "vanguard-helm" || spec.headgear === "sicarian-helm" || spec.headgear === "enginseer-hood") {
    const earGeo = gearGeometry(genome.teeth, 0.125, 0.165, 0.055, 0.055);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, trimMat);
      ear.rotation.y = Math.PI / 2;
      ear.position.set(side * 0.57, 0.12, 0.02);
      body.add(ear);
      animatedGears.push({ mesh: ear, dir: side, speed: 0.35 });
    }
  }

  // ── 8. Crimson Wax Purity Seals pinned cleanly to the shoulder mantle / hood fold ──
  if (spec.puritySeals >= 1) {
    const seal1 = buildPuritySeal(waxMat, parchmentMat, trimMat);
    seal1.position.set(-0.56, -0.54, 0.32);
    seal1.rotation.set(-0.18, -0.35, -0.10);
    body.add(seal1);
  }
  if (spec.puritySeals >= 2) {
    const seal2 = buildPuritySeal(waxMat, parchmentMat, trimMat);
    seal2.position.set(0.54, -0.56, 0.30);
    seal2.rotation.set(-0.18, 0.32, 0.10);
    seal2.scale.setScalar(0.88);
    body.add(seal2);
  }

  // ── 9. Skill Cogitator Rune Lamps (compact riveted brass gorget telemetry strip) ──
  const ledCount = Math.min(6, genome.leds);
  if (ledCount > 0) {
    const stripW = ledCount * 0.068 + 0.055;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(stripW, 0.042, 0.032), darkIronMat);
    strip.position.set(0, -0.49, 0.44);
    strip.rotation.x = -0.22;
    body.add(strip);
    for (let i = 0; i < ledCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colors.base,
        emissive: colors.base,
        emissiveIntensity: 1.25,
        roughness: 0.2,
        toneMapped: false,
      });
      leds.push(mat);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.02, 0.018), mat);
      lamp.position.set((i - (ledCount - 1) / 2) * 0.064, -0.49, 0.456);
      lamp.rotation.x = -0.22;
      body.add(lamp);
    }
  }

  // ── 10. Subagent Servo-Tether Aerials rising behind the shoulder/cowl ──
  const antennaCount = Math.min(3, genome.antennas);
  for (let i = 0; i < antennaCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const height = 0.62 + i * 0.14;
    const xBase = side * (0.48 + Math.floor(i / 2) * 0.12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.018, height, 8), trimMat);
    mast.position.set(xBase, 0.34 + height * 0.32, -0.34 - i * 0.06);
    mast.rotation.z = side * -0.08;
    body.add(mast);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), opticGlowMat);
    emitter.position.set(xBase + side * 0.04, 0.34 + height * 0.82, -0.34 - i * 0.06);
    body.add(emitter);
  }

  body.position.y = 0.04;

  const tmpBase = new THREE.Color();
  const tmpRing = new THREE.Color();

  return {
    root,
    update(t, dt, state) {
      const work = THREE.MathUtils.clamp(state.work, 0, 1);
      const err = THREE.MathUtils.clamp(state.err, 0, 1);

      body.position.y = 0.04 + Math.sin(t * 1.35) * 0.014;
      body.rotation.z = Math.sin(t * 0.72) * 0.016;

      const gearBoost = 1 + work * 4.0;
      for (const g of animatedGears) {
        if (g.mesh.rotation.y === Math.PI / 2) {
          g.mesh.rotation.x += dt * g.speed * g.dir * gearBoost;
        } else {
          g.mesh.rotation.z += dt * g.speed * g.dir * gearBoost;
        }
      }

      if (scanner) {
        const sweepFreq = 1.6 + work * 3.0;
        scanner.position.x = Math.sin(t * sweepFreq) * 0.17;
      }

      if (haloRings) {
        haloRings.rotation.y = t * (0.45 + work * 1.4);
        haloRings.position.y = 0.99 + Math.sin(t * 2.0) * 0.025;
      }

      if (servoProbe) {
        servoProbe.rotation.z = Math.sin(t * (1.2 + work * 2.5)) * 0.06;
        servoProbe.rotation.x = Math.cos(t * (0.9 + work * 2.0)) * 0.05;
      }

      if (radarMast) {
        radarMast.rotation.y = t * (0.8 + work * 2.8);
      }

      const pulse = 1 + Math.sin(t * (2.6 + work * 5.0)) * (0.12 + work * 0.18);
      const errFlicker = err > 0.01 ? 0.75 + 0.25 * Math.sin(t * 22) : 1;
      tmpBase.copy(colors.base).lerp(errColor, err);
      tmpRing.copy(colors.ring).lerp(errRing, err);
      opticGlowMat.color.copy(tmpBase);
      opticGlowMat.emissive.copy(tmpBase);
      opticGlowMat.emissiveIntensity = (1.35 + work * 0.65) * pulse * errFlicker;
      opticCoreMat.color.copy(tmpRing);
      haloMat.color.copy(tmpBase);
      haloMat.opacity = (0.58 + work * 0.24) * errFlicker;

      leds.forEach((led, i) => {
        const wave = 0.5 + 0.5 * Math.sin(t * (2.2 + work * 6.5) - i * 0.9);
        led.color.copy(tmpBase);
        led.emissive.copy(tmpBase);
        led.emissiveIntensity = (0.65 + wave * (1.0 + work * 1.2)) * errFlicker;
      });
    },
    dispose() {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            for (const v of Object.values(m)) {
              if (v instanceof THREE.Texture && !sharedTextures.has(v)) v.dispose();
            }
            m.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          if (obj.material.map && !sharedTextures.has(obj.material.map)) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    },
  };
}
