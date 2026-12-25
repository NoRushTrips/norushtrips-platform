import { describe, expect, it } from "vitest";
import { normalisePhone, validateEnquiry, type EnquiryInput } from "./enquiry";

const TODAY = new Date("2026-10-17T09:00:00Z");

const valid: EnquiryInput = {
  journeySlug: "japan-unhurried",
  destinationIdea: "",
  travelMonth: "2027-04",
  datesFlexible: true,
  duration: "1_to_2_weeks",
  travellingWith: "couple",
  adults: "2",
  children: "",
  priorities: ["food", "culture", "food"],
  pace: "easy",
  budget: "300k_500k",
  departureCity: " Mumbai ",
  name: " Asha Rao ",
  phone: "98765 43210",
  email: " Asha@Example.COM ",
  notes: "",
};

describe("normalisePhone", () => {
  it.each([
    ["98765 43210", "+919876543210"],
    ["098765 43210", "+919876543210"],
    ["+91 98765-43210", "+919876543210"],
    ["0044 20 7946 0958", "+442079460958"],
    ["+44 (20) 7946 0958", "+442079460958"],
  ])("normalises %s", (input, expected) => {
    expect(normalisePhone(input)).toBe(expected);
  });

  it.each(["", "call me", "12345", "+1234567890123456"])("rejects %j", (input) => {
    expect(normalisePhone(input)).toBeUndefined();
  });
});

describe("validateEnquiry", () => {
  it("accepts a complete enquiry and normalises it", () => {
    const result = validateEnquiry(valid, TODAY);
    expect(result).toEqual({
      ok: true,
      value: {
        journeySlug: "japan-unhurried",
        destinationIdea: null,
        travelMonth: "2027-04-01",
        datesFlexible: true,
        duration: "1_to_2_weeks",
        travellingWith: "couple",
        adults: 2,
        children: 0,
        priorities: ["food", "culture"],
        pace: "easy",
        budget: "300k_500k",
        departureCity: "Mumbai",
        name: "Asha Rao",
        phone: "+919876543210",
        email: "asha@example.com",
        notes: null,
        customise: false,
        customiseChanges: [],
      },
    });
  });

  it("accepts a blank enquiry with only the required fields", () => {
    const result = validateEnquiry(
      {
        ...valid,
        journeySlug: "",
        travelMonth: "",
        duration: "",
        priorities: [],
        pace: "",
        budget: "",
        departureCity: "",
      },
      TODAY,
    );
    expect(result.ok).toBe(true);
  });

  it("requires who is travelling, adults and contact details", () => {
    const result = validateEnquiry(
      { ...valid, travellingWith: "", adults: "0", name: " ", phone: "", email: "" },
      TODAY,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual(
        ["adults", "email", "name", "phone", "travellingWith"].sort(),
      );
    }
  });

  it("rejects values outside the listed options", () => {
    const result = validateEnquiry(
      { ...valid, duration: "forever", pace: "fast", budget: "lots", priorities: ["shopping"] },
      TODAY,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.errors).sort()).toEqual([
        "budget",
        "duration",
        "pace",
        "priorities",
      ]);
    }
  });

  it.each(["2026-09", "2030-01", "2027-13", "April"])("rejects travel month %s", (travelMonth) => {
    const result = validateEnquiry({ ...valid, travelMonth }, TODAY);
    expect(result.ok).toBe(false);
  });

  it("accepts the current month", () => {
    expect(validateEnquiry({ ...valid, travelMonth: "2026-10" }, TODAY).ok).toBe(true);
  });

  it("rejects an invalid email and too many children", () => {
    const result = validateEnquiry({ ...valid, email: "asha@", children: "11" }, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["children", "email"]);
  });
});

describe("validateEnquiry: customise for your group", () => {
  it("keeps a customisation of the chosen journey and its changes, once each", () => {
    const result = validateEnquiry(
      {
        ...valid,
        journeySlug: "ladakh-land-of-passes",
        customise: true,
        customiseChanges: ["slower", "own_group", "slower"],
      },
      TODAY,
    );
    expect(result.ok && result.value).toMatchObject({
      customise: true,
      customiseChanges: ["slower", "own_group"],
    });
  });

  it("is an ordinary enquiry without a journey", () => {
    const result = validateEnquiry(
      { ...valid, journeySlug: "", customise: true, customiseChanges: ["longer"] },
      TODAY,
    );
    expect(result.ok && result.value).toMatchObject({ customise: false, customiseChanges: [] });
  });

  it("refuses changes that are not on the list", () => {
    const result = validateEnquiry(
      {
        ...valid,
        journeySlug: "japan-unhurried",
        customise: true,
        customiseChanges: ["helicopter"],
      },
      TODAY,
    );
    expect(!result.ok && result.errors.customiseChanges).toBe("Choose from the listed options.");
  });
});
