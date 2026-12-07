import * as THREE from "three";

import { genomeKey, type AvatarGenome } from "./genome";
import { buildHead } from "./head";
import { buildStudioEnvironment } from "./materials";

/** Studio photo produit (horlogerie / design industriel) : contraste maîtrisé, softboxes nets, contre-jour indigo. */
export function makeStudio(renderer: THREE.WebGLRenderer): THREE.Scene {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new THREE.Scene();

  scene.environment = buildStudioEnvironment(renderer);
  scene.environmentIntensity = 1.18;

  // Éclairage physique 3 points équilibré (laisse respirer les ombres dans les chanfreins).
  scene.add(new THREE.AmbientLight(0x23283a, 0.42 * Math.PI));

  const key = new THREE.DirectionalLight(0xfff1de, 1.55 * Math.PI);
  key.position.set(2.8, 3.4, 3.6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x7c8aff, 2.35 * Math.PI);
  rim.position.set(-2.9, 1.9, -2.8);
  scene.add(rim);

  const warmEdge = new THREE.DirectionalLight(0xffad73, 0.72 * Math.PI);
  warmEdge.position.set(2.6, -0.4, -2.6);
  scene.add(warmEdge);

  return scene;
}

/** Un seul rendu hors écran « photographie » chaque buste pour les listes : pas un contexte WebGL par agent. */
const SNAP_SIZE = 224;
let snapRenderer: THREE.WebGLRenderer | null = null;
let snapScene: THREE.Scene | null = null;
let snapCamera: THREE.PerspectiveCamera | null = null;
let snapBroken = false;
const snapCache = new Map<string, string>();

/** Vignette déjà calculée, sans rien rendre. */
export function cachedSnapshot(genome: AvatarGenome): string | null {
  return snapCache.get(genomeKey(genome)) ?? null;
}

export function avatarSnapshot(genome: AvatarGenome): string | null {
  const key = genomeKey(genome);
  const cached = snapCache.get(key);
  if (cached) return cached;
  if (snapBroken) return null;
  try {
    if (!snapRenderer) {
      const canvas = document.createElement("canvas");
      snapRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
      snapRenderer.setPixelRatio(1);
      snapRenderer.setSize(SNAP_SIZE, SNAP_SIZE, false);
      snapScene = makeStudio(snapRenderer);
      snapCamera = new THREE.PerspectiveCamera(27, 1, 0.1, 50);
      snapCamera.position.set(0, 0.08, 3.35);
      snapCamera.lookAt(0, 0.03, 0);
    }
    const head = buildHead(genome);
    head.root.rotation.y = -0.3;
    head.update(1.4, 0.016, { work: 0, err: 0 });
    snapScene!.add(head.root);
    snapRenderer.render(snapScene!, snapCamera!);
    const url = snapRenderer.domElement.toDataURL("image/png");
    snapScene!.remove(head.root);
    head.dispose();
    snapCache.set(key, url);
    return url;
  } catch {
    snapBroken = true;
    return null;
  }
}
