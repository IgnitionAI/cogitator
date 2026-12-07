import { lazy, useMemo, useState } from "react";

import { agentGenome, type AvatarGenome, type AvatarSource, type AvatarType } from "./avatar/genome";

/** Buste Skitarii interactif en relief (chargement différé pour garder le premier rendu léger). */
export const AgentHead3D = lazy(() => import("./avatar/AgentHead3D"));

const COLORS = ["#5e6ad2", "#b0702a", "#2f7d5c", "#7a4aa8", "#a8455a", "#2b7a99", "#6b7a2f", "#8a5a2b"];
function letterColor(id: string): string {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length]!;
}

/** Portrait Skitarii haute définition détouré en WebP pour chaque archétype. */
export function avatarPortraitUrl(type: AvatarType): string {
  return `/avatars/${type}.webp`;
}

export function useAgentGenome(agent: AvatarSource | null): AvatarGenome | null {
  const skills = agent?.skills?.join("|") ?? "";
  const subagents = agent?.subagents?.length ?? 0;
  return useMemo(
    () => (agent ? agentGenome(agent) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [agent?.id, agent?.name, agent?.description, agent?.provider, skills, subagents],
  );
}

/** Vignette d'agent : buste Skitarii détouré instantané, avec repli sur l'initiale si l'image échoue. */
export function AgentFace(props: { agent: AvatarSource; size?: number; status?: "working" | "ready" | "idle" }) {
  const size = props.size ?? 38;
  const genome = useAgentGenome(props.agent)!;
  const src = avatarPortraitUrl(genome.type);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = failedSrc !== src;

  return <span
    className={`hub-avatar${showImage ? " is-machine" : ""}`}
    style={{ width: size, height: size, background: showImage ? undefined : letterColor(props.agent.id), fontSize: Math.round(size * 0.4) }}
    aria-hidden="true"
  >
    {showImage
      ? <img src={src} alt="" width={size} height={size} loading="eager" decoding="async" onError={() => setFailedSrc(src)} />
      : props.agent.name.trim().charAt(0).toUpperCase() || "?"}
    {props.status ? <span className={`hub-presence is-${props.status}`} /> : null}
  </span>;
}
