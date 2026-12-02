// Gold Skulls + reward tree ownership, saved in this browser.
import { useSyncExternalStore } from "react";
import { canBuyNode, getNode, treeBonuses, type NodeId, type TreeBonuses } from "./sim/rewardTree";

const KEY = "mso-skulls-v1";
type SkullState = { skulls: number; owned: NodeId[]; botDuelDay: string | null };
const EMPTY: SkullState = { skulls: 0, owned: [], botDuelDay: null };

let state: SkullState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof localStorage === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<SkullState> | null;
    if (raw) {
      state = {
        skulls: Math.max(0, Math.min(9999, Math.floor(Number(raw.skulls) || 0))),
        owned: (raw.owned ?? []).filter((id): id is NodeId => !!getNode(id)),
        botDuelDay: typeof raw.botDuelDay === "string" ? raw.botDuelDay : null,
      };
    }
  } catch {
    state = EMPTY;
  }
}

function save(next: SkullState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l());
}

export function getSkullState(): SkullState {
  load();
  return state;
}

export function addSkulls(n: number) {
  load();
  if (n > 0) save({ ...state, skulls: state.skulls + n });
}

export function buyTreeNode(id: NodeId): void {
  load();
  if (!canBuyNode(id, state.owned, state.skulls)) throw new Error("Not enough skulls or the node is locked");
  save({ ...state, skulls: state.skulls - getNode(id)!.cost, owned: [...state.owned, id] });
}

export function markBotDuelDay(day: string) {
  load();
  save({ ...state, botDuelDay: day });
}

export function currentBonuses(): TreeBonuses {
  return treeBonuses(getSkullState().owned);
}

const serverSnapshot = EMPTY;
export function useSkulls(): SkullState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getSkullState,
    () => serverSnapshot,
  );
}
