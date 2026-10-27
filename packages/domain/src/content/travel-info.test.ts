import { describe, expect, it } from "vitest";
import type { FieldErrors } from "./validation";
import { validateMustKnow, validateVisa, type VisaInput } from "./travel-info";

const TODAY = new Date("2026-10-26T09:00:00Z");
const empty: VisaInput = {
  requirement: "",
  howToApply: "",
  processingTime: "",
  cost: "",
  officialUrl: "",
  checkedAt: "",
};

describe("validateVisa", () => {
  it("allows no visa information at all", () => {
    const errors: FieldErrors = {};
    expect(validateVisa(empty, errors, TODAY).requirement).toBeNull();
    expect(errors).toEqual({});
  });

  it("keeps complete visa rules", () => {
    const errors: FieldErrors = {};
    const visa = validateVisa(
      {
        requirement: "e_visa",
        howToApply: " Apply online ",
        processingTime: "About 5 working days",
        cost: "",
        officialUrl: "https://www.mofa.go.jp/",
        checkedAt: "2026-10-26",
      },
      errors,
      TODAY,
    );
    expect(errors).toEqual({});
    expect(visa).toMatchObject({ requirement: "e_visa", howToApply: "Apply online", cost: null });
  });

  it.each([
    [{ ...empty, howToApply: "Apply online" }, "visaRequirement"],
    [{ ...empty, requirement: "maybe" }, "visaRequirement"],
    [{ ...empty, requirement: "visa", officialUrl: "http://example.com" }, "visaOfficialUrl"],
    [{ ...empty, requirement: "visa", checkedAt: "26/10/2026" }, "visaCheckedAt"],
    [{ ...empty, requirement: "visa", checkedAt: "2026-11-01" }, "visaCheckedAt"],
  ])("reports %o on %s", (input, field) => {
    const errors: FieldErrors = {};
    validateVisa(input, errors, TODAY);
    expect(errors[field]).toBeTruthy();
  });
});

describe("validateMustKnow", () => {
  it("drops empty rows and checks topic and text", () => {
    const errors: FieldErrors = {};
    const points = validateMustKnow(
      [
        { topic: "culture", body: " Bow slightly when greeting. " },
        { topic: "", body: "" },
        { topic: "weather", body: "Rainy in June." },
        { topic: "money", body: "" },
      ],
      errors,
    );
    expect(points[0]).toEqual({ topic: "culture", body: "Bow slightly when greeting." });
    expect(points).toHaveLength(3);
    expect(Object.keys(errors).sort()).toEqual(["mustKnow.1.topic", "mustKnow.2.body"]);
  });
});
