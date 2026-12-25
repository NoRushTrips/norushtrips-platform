import { describe, expect, it } from "vitest";
import {
  departureEndDate,
  neededToRun,
  placesLeft,
  validateDeparture,
  type DepartureInput,
} from "./departure";

const tour = { durationDays: 9, sellingModes: ["FIXED_DEPARTURE"] as const };
const input: DepartureInput = {
  tourId: "tour-1",
  startDate: "2027-06-10",
  endDate: "",
  status: "",
  capacity: "10",
  minGroupSize: "5",
  bookedCount: "3",
  priceAmount: "",
  priceCurrency: "",
  notes: "",
};

describe("departureEndDate", () => {
  it("is the start date plus the length minus one day", () => {
    expect(departureEndDate("2027-06-10", 9)).toBe("2027-06-18");
    expect(departureEndDate("2027-12-28", 5)).toBe("2028-01-01");
    expect(departureEndDate("2027-06-10", 1)).toBe("2027-06-10");
  });

  it("is undefined without a valid start date or length", () => {
    expect(departureEndDate("", 9)).toBeUndefined();
    expect(departureEndDate("2027-02-30", 9)).toBeUndefined();
    expect(departureEndDate("2027-06-10", 0)).toBeUndefined();
  });
});

describe("validateDeparture: end date and group size", () => {
  it("works out an empty end date and keeps the group size and bookings", () => {
    const result = validateDeparture(input, tour);
    expect(result.ok && result.value).toMatchObject({
      endDate: "2027-06-18",
      capacity: 10,
      minGroupSize: 5,
      bookedCount: 3,
    });
  });

  it("treats empty minimum and bookings as none", () => {
    const result = validateDeparture({ ...input, minGroupSize: "", bookedCount: "" }, tour);
    expect(result.ok && result.value).toMatchObject({ minGroupSize: null, bookedCount: 0 });
  });

  it("refuses a minimum above the maximum", () => {
    const result = validateDeparture({ ...input, minGroupSize: "12" }, tour);
    expect(!result.ok && result.errors.minGroupSize).toBe(
      "The minimum is larger than the maximum group size.",
    );
  });

  it("refuses more bookings than places, and counts that are not whole numbers", () => {
    const over = validateDeparture({ ...input, bookedCount: "11" }, tour);
    expect(!over.ok && over.errors.bookedCount).toBe(
      "More places booked than the maximum group size (10).",
    );
    const bad = validateDeparture({ ...input, bookedCount: "-1" }, tour);
    expect(!bad.ok && bad.errors.bookedCount).toBeTruthy();
  });

  it("allows any number of bookings when there is no maximum", () => {
    const result = validateDeparture({ ...input, capacity: "", bookedCount: "40" }, tour);
    expect(result.ok && result.value.bookedCount).toBe(40);
  });
});

describe("places left and needed to run", () => {
  it("counts down to full and up to the minimum", () => {
    expect(placesLeft({ capacity: 10, bookedCount: 3 })).toBe(7);
    expect(placesLeft({ capacity: 10, bookedCount: 10 })).toBe(0);
    expect(placesLeft({ capacity: null, bookedCount: 3 })).toBeNull();
    expect(neededToRun({ minGroupSize: 5, bookedCount: 3 })).toBe(2);
    expect(neededToRun({ minGroupSize: 5, bookedCount: 6 })).toBe(0);
    expect(neededToRun({ minGroupSize: null, bookedCount: 0 })).toBe(0);
  });
});
