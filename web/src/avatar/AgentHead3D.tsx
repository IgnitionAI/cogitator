import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { AvatarGenome, AvatarType } from "./genome";

/** Couleur d'aura optique propre à chaque unité Skitarii / Adeptus Mechanicus. */
const AURA_COLOR: Record<AvatarType, string> = {
  intendant: "#3be8ff",
  artificier: "#ff8c2b",
  sentinelle: "#ff3b30",
  oracle: "#24f2be",
  archiviste: "#48e5ff",
  logisticien: "#4ad8ff",
  novice: "#42dcff",
};

/** Anneau crénelé Opus Machina en filigrane rotatif derrière le buste Skitarii. */
function OpusMachinaHalo() {
  const teeth = 16;
  const rInner = 40.5;
  const rOuter = 46.5;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const step = (Math.PI * 2) / teeth;
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.56;
    const a3 = a0 + step * 0.72;
    const p = (r: number, a: number) => `${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`;
    pts.push(p(rInner, a0), p(rOuter, a1), p(rOuter, a2), p(rInner, a3));
  }
  return (
    <svg className="skitarii-halo-svg" viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="miter" opacity="0.45" />
      <circle cx="50" cy="50" r="36.5" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" opacity="0.35" />
    </svg>
  );
}

/**
 * Buste Skitarii haute définition en scène 3D interactive (parallaxe souris, halo Opus Machina rotatif,
 * respiration mécanique et états actif / alerte sans surcharge WebGL).
 */
export default function AgentHead3D(props: { genome: AvatarGenome; working?: boolean; error?: boolean; size?: number }) {
  const size = props.size ?? 150;
  const stageRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const src = `/avatars/${props.genome.type}.webp`;
  const aura = props.error ? "#ff2e2a" : AURA_COLOR[props.genome.type];

  useEffect(() => { setFailed(false); }, [src]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;

    const onMove = (event: PointerEvent) => {
      targetX = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      el.style.setProperty("--rx", `${(-curY * 9).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(curX * 13).toFixed(2)}deg`);
      el.style.setProperty("--sx", `${(50 + curX * 26).toFixed(1)}%`);
      el.style.setProperty("--sy", `${(38 + curY * 22).toFixed(1)}%`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  if (failed) return <img src="/icon.png" alt="" width={size} height={size} />;

  const classes = [
    "agent-head-3d",
    "skitarii-stage",
    props.working ? "is-working" : "",
    props.error ? "is-error" : "",
  ].filter(Boolean).join(" ");

  return (
    <div
      ref={stageRef}
      className={classes}
      style={{ width: size, height: size, "--skitarii-aura": aura } as CSSProperties}
      aria-hidden="true"
    >
      <div className="skitarii-rig">
        <span className="skitarii-aura" />
        <span className="skitarii-halo"><OpusMachinaHalo /></span>
        <img
          className="skitarii-bust"
          src={src}
          alt=""
          width={size}
          height={size}
          decoding="async"
          onError={() => setFailed(true)}
        />
      </div>
    </div>
  );
}
