import { describe, expect, it } from "vitest";
import {
  angleBetween,
  bearing,
  haversine,
  type LonLat,
  lineLength,
  pointToSegment,
  simplify,
} from "../src";
import { fromMinutes, isLocalDate, isLocalTime, isoWeekday, toMinutes } from "../src/time";

describe("geometry", () => {
  it("measures one degree of latitude as about 111.2 km", () => {
    expect(haversine([10, 60], [10, 61])).toBeCloseTo(111_195, -1);
  });

  it("gives bearings clockwise from north", () => {
    expect(bearing([10, 60], [10, 61])).toBeCloseTo(0, 5);
    expect(bearing([10, 60], [10.01, 60])).toBeCloseTo(90, 1);
    expect(bearing([10, 61], [10, 60])).toBeCloseTo(180, 5);
    expect(angleBetween(350, 10)).toBe(20);
    expect(angleBetween(0, 180)).toBe(180);
  });

  it("finds the distance from a point to a segment and where it falls", () => {
    const a: LonLat = [10, 60];
    const b: LonLat = [10, 60.01];
    // 30 m east of the middle of the segment.
    const east = 30 / (111_195 * Math.cos((60 * Math.PI) / 180));
    const hit = pointToSegment([10 + east, 60.005], a, b);
    expect(hit.distance).toBeCloseTo(30, 0);
    expect(hit.t).toBeCloseTo(0.5, 2);
    // Beyond the end the closest point is the end itself.
    expect(pointToSegment([10, 60.02], a, b).t).toBe(1);
  });

  it("simplifies with Douglas–Peucker, keeping the ends and real bends", () => {
    const straight: LonLat[] = Array.from({ length: 50 }, (_, i) => [10, 60 + i * 0.001]);
    expect(simplify(straight, 5)).toEqual([straight[0], straight[49]]);

    const bend: LonLat[] = [
      [10, 60],
      [10, 60.01],
      [10.02, 60.01],
    ];
    expect(simplify(bend, 5)).toHaveLength(3);
    expect(lineLength(simplify(bend, 5))).toBeCloseTo(lineLength(bend), 3);
  });
});

describe("local time", () => {
  it("round-trips wall-clock time without a time zone", () => {
    const t = toMinutes({ date: "2026-12-01", time: "23:50" });
    expect(fromMinutes(t + 20)).toEqual({ date: "2026-12-02", time: "00:10" });
    expect(isoWeekday("2026-12-01")).toBe(2);
    expect(isoWeekday("2026-12-06")).toBe(7);
  });

  it("validates dates and times", () => {
    expect(isLocalDate("2026-02-29")).toBe(false);
    expect(isLocalDate("2028-02-29")).toBe(true);
    expect(isLocalTime("24:00")).toBe(false);
    expect(isLocalTime("07:05")).toBe(true);
  });
});
