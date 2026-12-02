// Which footstep sound plays where — pure.
import type { MapId } from "./maps";
export type Surface = "sand" | "grass" | "snow" | "stone" | "metal";

export const DESERT_GRASS_RADIUS = 30;

export function surfaceAt(map: MapId, x: number, z: number, underground = false): Surface {
  if (underground) return "stone";
  if (map === "jungle") return "grass";
  if (map === "frozen") return "snow";
  if (map === "neon") return "metal";
  if (map === "lava") return "stone";
  return Math.hypot(x, z) > DESERT_GRASS_RADIUS ? "grass" : "sand";
}

/** Seconds between footsteps. */
export function stepInterval(sprinting: boolean, aiming: boolean): number {
  if (aiming) return 0.62;
  return sprinting ? 0.29 : 0.42;
}
