// Low / High graphics preference, saved in this browser.
export type GraphicsQuality = "low" | "high";
const KEY = "mso-graphics-v1";

export function getGraphics(): GraphicsQuality {
  if (typeof localStorage === "undefined") return "high";
  const v = localStorage.getItem(KEY);
  if (v === "low" || v === "high") return v;
  // Phones default to Low so they stay smooth.
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches ? "low" : "high";
}
export function setGraphics(q: GraphicsQuality) {
  try { localStorage.setItem(KEY, q); } catch { /* ignore */ }
}
