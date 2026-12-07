import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildStudioEnvironment, getProceduralMaps } from "./avatar/materials";

/** Fallback mark when WebGL is unavailable: the static favicon. */
function BrandLogoFallback() {
  return <img src="/favicon.png" alt="" className="brand-logo" width={26} height={26} />;
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Shared high-contrast studio photography probe so the cog reflects crisp strip-light lines. */
function Environment() {
  const scene = useThree((state) => state.scene);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.16;
    const texture = buildStudioEnvironment(gl);
    scene.environment = texture;
    scene.environmentIntensity = 1.25;
    invalidate();
    return () => {
      scene.environment = null;
      texture.dispose();
    };
  }, [scene, gl, invalidate]);
  return null;
}

const PLASMA_VERTEX = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vPos = position;
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vView = normalize(viewPosition.xyz);
  vNormal = normalMatrix * normal;
  gl_Position = projectionMatrix * viewPosition;
}
`;

const PLASMA_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vView;

float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
                mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y);
  float b = mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
                mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y);
  return mix(a, b, f.z);
}

float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * vnoise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec3 p = normalize(vPos + 1e-4);
  float angle = uTime * 0.55 + 2.4 * length(p.xy);
  float c = cos(angle);
  float s = sin(angle);
  vec3 swirl = vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);

  float n = fbm(swirl * 2.5 + vec3(0.0, 0.0, uTime * 0.2));
  float n2 = fbm(swirl * 6.0 - vec3(uTime * 0.15));

  float r = length(p.xy);
  float arms = 0.5 + 0.5 * sin(atan(p.y, p.x) * 6.0 - r * 8.5 + uTime * 1.1 + n * 2.2);
  vec3 col = mix(vec3(0.04, 0.04, 0.18), vec3(0.26, 0.24, 0.88), smoothstep(0.18, 0.78, n));
  col = mix(col, vec3(0.56, 0.54, 1.0), smoothstep(0.58, 0.96, arms) * (0.5 + 0.5 * n2));
  col = mix(col, vec3(0.84, 0.88, 1.0), pow(smoothstep(0.55, 0.98, n2), 2.2) * 0.48);
  float facing = abs(dot(normalize(vNormal), normalize(vView)));
  col += vec3(0.95, 0.94, 1.0) * pow(max(0.0, 1.0 - r * 1.45), 5.0) * 0.85;
  col += vec3(0.42, 0.36, 1.0) * pow(1.0 - facing, 2.2) * 0.65;
  col *= 0.78 + 0.44 * n;
  gl_FragColor = vec4(col, 1.0);
}
`;

const GLOW_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const GLOW_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uTime;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float glow = pow(smoothstep(1.0, 0.0, d), 2.8);
  float pulse = 0.94 + 0.06 * sin(uTime * 1.5);
  vec3 col = mix(vec3(0.24, 0.18, 0.92), vec3(0.54, 0.52, 1.0), pow(glow, 2.0)) * glow * pulse * 1.05;
  gl_FragColor = vec4(col, glow * 0.65 * pulse);
}
`;

/** Cog outline: precision machined involute-style teeth with crisp bevels. */
function gearGeometry(teeth: number, rootRadius: number, tipRadius: number, holeRadius: number, depth: number) {
  const segments = teeth * 20;
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const wave = Math.cos(teeth * angle);
    const radius = THREE.MathUtils.lerp(rootRadius, tipRadius, THREE.MathUtils.smoothstep(wave, -0.18, 0.58));
    points.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
  }
  const shape = new THREE.Shape(points);
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.065,
    bevelSegments: 4,
    curveSegments: 28,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

const INDEX_TICKS = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);

function Cog({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const maps = useMemo(getProceduralMaps, []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const gear = useMemo(() => gearGeometry(6, 0.84, 1.08, 0.58, 0.28), []);
  useEffect(() => () => gear.dispose(), [gear]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    if (reduced || !group.current) return;
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    group.current.rotation.y = Math.sin(t * 0.5) * 0.48 + pointer.current.x * 0.32;
    group.current.rotation.x = Math.sin(t * 0.72) * 0.12 + pointer.current.y * 0.2;
    group.current.rotation.z = Math.sin(t * 0.32) * 0.05;
    group.current.position.y = Math.sin(t * 1.05) * 0.018;
  });

  return (
    <group ref={group}>
      {/* Outer machined champagne-gold cog with linear brushed finish */}
      <mesh geometry={gear}>
        <meshStandardMaterial
          color="#dfb06a"
          metalness={0.96}
          roughness={0.25}
          bumpMap={maps.brushedBump}
          bumpScale={0.008}
          roughnessMap={maps.brushedRough}
        />
      </mesh>
      {/* Inner bead-blasted dark titanium chassis */}
      <mesh geometry={gear} position={[0, 0, 0.032]} scale={[0.85, 0.85, 1.08]}>
        <meshPhysicalMaterial
          color="#23283c"
          metalness={0.42}
          roughness={0.46}
          clearcoat={0.2}
          clearcoatRoughness={0.4}
          bumpMap={maps.ceramicBump}
          bumpScale={0.004}
        />
      </mesh>
      {/* Knurled horological bezel ring */}
      <mesh position={[0, 0, 0.24]}>
        <torusGeometry args={[0.515, 0.072, 24, 72]} />
        <meshStandardMaterial
          color="#e8c282"
          metalness={0.96}
          roughness={0.22}
          bumpMap={maps.knurlBump}
          bumpScale={0.014}
        />
      </mesh>
      {/* 12 horological index ticks around the inner bezel */}
      {INDEX_TICKS.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 0.445, Math.sin(angle) * 0.445, 0.255]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[i % 3 === 0 ? 0.065 : 0.04, 0.014, 0.018]} />
          <meshStandardMaterial color="#f2d59d" metalness={0.95} roughness={0.2} />
        </mesh>
      ))}
      {/* Swirling plasma core seated deep inside the bezel */}
      <mesh position={[0, 0, 0.12]} scale={[1, 1, 0.36]}>
        <sphereGeometry args={[0.45, 64, 64]} />
        <shaderMaterial uniforms={uniforms} vertexShader={PLASMA_VERTEX} fragmentShader={PLASMA_FRAGMENT} toneMapped={false} />
      </mesh>
      {/* Domed sapphire crystal cover over the plasma core */}
      <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[0.465, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.32]} />
        <meshPhysicalMaterial
          color="#0e1226"
          metalness={0.05}
          roughness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.03}
          reflectivity={0.95}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>
      {/* Soft calibrated ambient halo behind the mark */}
      <mesh position={[0, 0, -0.58]} scale={[4.4, 4.4, 1]}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={GLOW_VERTEX}
          fragmentShader={GLOW_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function BrandLogo3D({ size }: { size?: number } = {}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduced = usePrefersReducedMotion();
  const webgl = useMemo(hasWebGL, []);

  // The sidebar is off-canvas on mobile: stop the render loop when the mark is not on screen.
  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (!webgl) return <BrandLogoFallback />;

  return (
    <div ref={wrap} className="brand-3d" aria-hidden="true" style={size ? { width: size, height: size, margin: 0 } : undefined}>
      <Canvas
        camera={{ position: [0, 0, 3.65], fov: 38 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        frameloop={reduced || !visible ? "demand" : "always"}
      >
        <Environment />
        <ambientLight intensity={0.4} color="#282f46" />
        <directionalLight position={[2.6, 3.2, 3.8]} intensity={1.8} color="#fff1dc" />
        <pointLight position={[-2.6, 0.8, 1.8]} intensity={4.2} color="#8b82ff" distance={9} />
        <Cog reduced={reduced} />
      </Canvas>
    </div>
  );
}
