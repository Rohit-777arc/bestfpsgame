import { describe, expect, it } from "vitest";
import { stepInterval, surfaceAt } from "./surfaces";

describe("footstep surfaces", () => {
  it("each map has its own ground sound", () => {
    expect(surfaceAt("desert", 0, 0)).toBe("sand");
    expect(surfaceAt("jungle", 0, 0)).toBe("grass");
    expect(surfaceAt("frozen", 0, 0)).toBe("snow");
    expect(surfaceAt("neon", 0, 0)).toBe("metal");
    expect(surfaceAt("lava", 0, 0)).toBe("stone");
  });
  it("desert edges are grass, underground is stone", () => {
    expect(surfaceAt("desert", 33, 0)).toBe("grass");
    expect(surfaceAt("desert", 0, 0, true)).toBe("stone");
  });
  it("sprinting steps faster", () => {
    expect(stepInterval(true, false)).toBeLessThan(stepInterval(false, false));
  });
});
