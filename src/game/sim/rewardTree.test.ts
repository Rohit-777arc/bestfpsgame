import { describe, expect, it } from "vitest";
import {
  botDuelSkulls, bruteDropsSkull, canBuyNode, dungeonClearSkulls, lotteryDropsSkull,
  nodeState, TREE, treeBonuses, undergroundRoomSkulls,
} from "./rewardTree";

describe("reward tree", () => {
  it("has 3 branches of 4 nodes costing 1, 2, 3 and 5 skulls", () => {
    expect(TREE.length).toBe(12);
    for (const branch of ["firepower", "survival", "fortune"]) {
      expect(TREE.filter((n) => n.branch === branch).map((n) => n.cost)).toEqual([1, 2, 3, 5]);
    }
  });
  it("a node can only be bought after the one before it", () => {
    expect(nodeState("fp1", [])).toBe("available");
    expect(nodeState("fp2", [])).toBe("locked");
    expect(canBuyNode("fp2", [], 99)).toBe(false);
    expect(canBuyNode("fp2", ["fp1"], 2)).toBe(true);
    expect(canBuyNode("fp2", ["fp1"], 1)).toBe(false);
    expect(nodeState("fp1", ["fp1"])).toBe("owned");
    expect(canBuyNode("fp1", ["fp1"], 99)).toBe(false);
  });
  it("bonuses match the node descriptions", () => {
    const b = treeBonuses(["fp1", "fp2", "fp3", "sv1", "sv2"]);
    expect(b.damageMult).toBe(1.05);
    expect(b.reloadMult).toBe(0.85);
    expect(b.magMult).toBe(1.25);
    expect(b.hpBonus).toBe(10);
    expect(b.armourBonus).toBe(10);
    expect(treeBonuses([]).damageMult).toBe(1);
    expect(treeBonuses(["fp1", "fp4"]).damageMult).toBeCloseTo(1.15);
  });
});

describe("gold skull drops", () => {
  it("final dungeon wave: Easy 1, Normal 1, Hard 2; Skull King doubles it", () => {
    expect(dungeonClearSkulls("easy")).toBe(1);
    expect(dungeonClearSkulls("normal")).toBe(1);
    expect(dungeonClearSkulls("hard")).toBe(2);
    expect(dungeonClearSkulls("hard", ["fo4"])).toBe(4);
  });
  it("every 5th underground room gives 1 skull", () => {
    expect(undergroundRoomSkulls(4)).toBe(0);
    expect(undergroundRoomSkulls(5)).toBe(1);
    expect(undergroundRoomSkulls(10)).toBe(1);
    expect(undergroundRoomSkulls(4, ["fo3"])).toBe(1);
  });
  it("brutes drop a skull 3% of the time, 6% with Grave Luck", () => {
    expect(bruteDropsSkull(0.029)).toBe(true);
    expect(bruteDropsSkull(0.031)).toBe(false);
    expect(bruteDropsSkull(0.05, ["fo2"])).toBe(true);
  });
  it("lucky draw has a 1% skull prize", () => {
    expect(lotteryDropsSkull(0.009)).toBe(true);
    expect(lotteryDropsSkull(0.011)).toBe(false);
  });
  it("Bot Duel speed 5 without dying pays 1 skull once a day", () => {
    expect(botDuelSkulls(5, false, null, "2026-12-02")).toBe(1);
    expect(botDuelSkulls(5, false, "2026-12-02", "2026-12-02")).toBe(0);
    expect(botDuelSkulls(4, false, null, "2026-12-02")).toBe(0);
    expect(botDuelSkulls(5, true, null, "2026-12-02")).toBe(0);
  });
});
