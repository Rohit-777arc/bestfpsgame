// Reward tree + Gold Skull rules — pure, no React/three.
import type { Difficulty } from "./waves";

export type BranchId = "firepower" | "survival" | "fortune";
export type NodeId =
  | "fp1" | "fp2" | "fp3" | "fp4"
  | "sv1" | "sv2" | "sv3" | "sv4"
  | "fo1" | "fo2" | "fo3" | "fo4";

export interface TreeNode {
  id: NodeId;
  branch: BranchId;
  tier: 1 | 2 | 3 | 4;
  name: string;
  desc: string;
  icon: string;
  cost: number;
  requires: NodeId | null;
}

export const NODE_COSTS = [1, 2, 3, 5] as const;

const node = (id: NodeId, branch: BranchId, tier: 1 | 2 | 3 | 4, name: string, desc: string, icon: string, requires: NodeId | null): TreeNode =>
  ({ id, branch, tier, name, desc, icon, cost: NODE_COSTS[tier - 1], requires });

export const TREE: TreeNode[] = [
  node("fp1", "firepower", 1, "Hot Rounds", "+5% damage with every gun", "🔥", null),
  node("fp2", "firepower", 2, "Quick Hands", "Reload 15% faster", "⚡", "fp1"),
  node("fp3", "firepower", 3, "Deep Mags", "+25% magazine size", "🧨", "fp2"),
  node("fp4", "firepower", 4, "Overdrive", "+10% more damage (15% total) with every gun", "💥", "fp3"),
  node("sv1", "survival", 1, "Thick Skin", "+10 max health", "❤", null),
  node("sv2", "survival", 2, "Plated", "+10% damage reduction", "🛡", "sv1"),
  node("sv3", "survival", 3, "Second Wind", "Regenerate 2 HP per second out of combat", "✚", "sv2"),
  node("sv4", "survival", 4, "Phoenix", "Come back once per dungeon run with full health", "🪶", "sv3"),
  node("fo1", "fortune", 1, "Scavenger", "25% chance for extra scrap from kills", "⛏", null),
  node("fo2", "fortune", 2, "Grave Luck", "Skull drop chance from brutes 3% → 6%", "☠", "fo1"),
  node("fo3", "fortune", 3, "Bone Collector", "Every 4th underground room gives a skull (was 5th)", "🦴", "fo2"),
  node("fo4", "fortune", 4, "Skull King", "Double skulls for clearing a dungeon", "👑", "fo3"),
];

export const BRANCHES: Record<BranchId, { name: string; color: string }> = {
  firepower: { name: "FIREPOWER", color: "#ff5a3a" },
  survival: { name: "SURVIVAL", color: "#3ee08f" },
  fortune: { name: "FORTUNE", color: "#ffc93a" },
};

export function getNode(id: string): TreeNode | undefined {
  return TREE.find((n) => n.id === id);
}

export type NodeState = "owned" | "available" | "locked";

export function nodeState(id: NodeId, owned: readonly string[]): NodeState {
  if (owned.includes(id)) return "owned";
  const n = getNode(id);
  if (!n) return "locked";
  return n.requires === null || owned.includes(n.requires) ? "available" : "locked";
}

export function canBuyNode(id: NodeId, owned: readonly string[], skulls: number): boolean {
  const n = getNode(id);
  return !!n && nodeState(id, owned) === "available" && skulls >= n.cost;
}

export interface TreeBonuses {
  damageMult: number;
  reloadMult: number;
  magMult: number;
  hpBonus: number;
  armourBonus: number;
  regenPerSecond: number;
  extraLife: boolean;
  extraScrapChance: number;
  bruteSkullChance: number;
  undergroundSkullEvery: number;
  dungeonSkullMult: number;
}

export function treeBonuses(owned: readonly string[]): TreeBonuses {
  const has = (id: NodeId) => owned.includes(id);
  return {
    damageMult: (has("fp1") ? 1.05 : 1) + (has("fp4") ? 0.1 : 0),
    reloadMult: has("fp2") ? 0.85 : 1,
    magMult: has("fp3") ? 1.25 : 1,
    hpBonus: has("sv1") ? 10 : 0,
    armourBonus: has("sv2") ? 10 : 0,
    regenPerSecond: has("sv3") ? 2 : 0,
    extraLife: has("sv4"),
    extraScrapChance: has("fo1") ? 0.25 : 0,
    bruteSkullChance: has("fo2") ? 0.06 : 0.03,
    undergroundSkullEvery: has("fo3") ? 4 : 5,
    dungeonSkullMult: has("fo4") ? 2 : 1,
  };
}

/** Skulls for clearing the final Gunfight wave. */
export function dungeonClearSkulls(difficulty: Difficulty, owned: readonly string[] = []): number {
  const base = difficulty === "hard" ? 2 : 1;
  return base * treeBonuses(owned).dungeonSkullMult;
}

/** Skulls for reaching an underground room. */
export function undergroundRoomSkulls(room: number, owned: readonly string[] = []): number {
  const every = treeBonuses(owned).undergroundSkullEvery;
  return room > 0 && room % every === 0 ? 1 : 0;
}

export function bruteDropsSkull(roll: number, owned: readonly string[] = []): boolean {
  return roll < treeBonuses(owned).bruteSkullChance;
}

export const LOTTERY_SKULL_CHANCE = 0.01;
export function lotteryDropsSkull(roll: number): boolean {
  return roll < LOTTERY_SKULL_CHANCE;
}

/** Bot Duel on speed 5 without dying pays 1 skull once per calendar day. */
export function botDuelSkulls(level: number, died: boolean, lastDay: string | null, today: string): number {
  return level >= 5 && !died && lastDay !== today ? 1 : 0;
}
