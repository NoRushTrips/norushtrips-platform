import { describe, expect, it } from "vitest";
import { bestMonths } from "./best-months";

const japan = [
  { name: "Spring", months: "Late March – May" },
  { name: "Autumn", months: "October – November" },
];

describe("bestMonths", () => {
  it("reads a range", () => {
    expect(bestMonths("June – September")).toEqual([6, 7, 8, 9]);
    expect(bestMonths("Feb-Apr")).toEqual([2, 3, 4]);
    expect(bestMonths("May to October")).toEqual([5, 6, 7, 8, 9, 10]);
  });

  it("wraps a range over the new year", () => {
    expect(bestMonths("November – February")).toEqual([1, 2, 11, 12]);
  });

  it("reads single months and lists", () => {
    expect(bestMonths("October")).toEqual([10]);
    expect(bestMonths("March, April and October")).toEqual([3, 4, 10]);
  });

  it("reads seasons through the destination's seasons", () => {
    expect(bestMonths("Spring · Autumn", japan)).toEqual([3, 4, 5, 10, 11]);
  });

  it("gives every month for any time, and none for text it cannot read", () => {
    expect(bestMonths("Any")).toHaveLength(12);
    expect(bestMonths("Year-round")).toHaveLength(12);
    expect(bestMonths("Late Summer")).toEqual([]);
    expect(bestMonths("")).toEqual([]);
  });
});
