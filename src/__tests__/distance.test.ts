import { describe, it, expect } from "vitest";
import { haversineDistance } from "@/lib/distance";

describe("haversineDistance", () => {
  it("returns 0 for same point", () => {
    expect(haversineDistance(59.91, 10.75, 59.91, 10.75)).toBe(0);
  });

  it("calculates Oslo to Stockholm (~420km)", () => {
    const dist = haversineDistance(59.9139, 10.7522, 59.3293, 18.0686);
    expect(dist).toBeGreaterThan(400);
    expect(dist).toBeLessThan(440);
  });

  it("calculates London to Paris (~340km)", () => {
    const dist = haversineDistance(51.5074, -0.1278, 48.8566, 2.3522);
    expect(dist).toBeGreaterThan(330);
    expect(dist).toBeLessThan(350);
  });

  it("calculates long distance: Tokyo to New York (~10,800km)", () => {
    const dist = haversineDistance(35.6762, 139.6503, 40.7128, -74.006);
    expect(dist).toBeGreaterThan(10700);
    expect(dist).toBeLessThan(10900);
  });
});
