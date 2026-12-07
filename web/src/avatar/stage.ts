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

  // Éclairage physique 3 points type Monde-Forge (clé laiton chaude, rim acier martien, reflet braise discret).
  scene.add(new THREE.AmbientLight(0x2d2834, 0.52 * Math.PI));

  const key = new THREE.DirectionalLight(0xffebd0, 1.75 * Math.PI);
  key.position.set(2.8, 3.4, 3.8);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x88b4ff, 2.4 * Math.PI);
  rim.position.set(-2.9, 2.1, -2.6);
  scene.add(rim);

  const warmEdge = new THREE.DirectionalLight(0xd9483b, 0.85 * Math.PI);
  warmEdge.position.set(2.4, -0.8, -2.4);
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
      snapCamera.position.set(0, 0.12, 4.15);
      snapCamera.lookAt(0, 0.08, 0);
    }
    const head = buildHead(genome);
    head.root.rotation.y = -0.26;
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
