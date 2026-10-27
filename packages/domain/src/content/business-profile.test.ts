import { describe, expect, it } from "vitest";
import {
  validateBusinessProfile,
  verificationCode,
  type BusinessProfileInput,
} from "./business-profile";

const TODAY = new Date("2026-10-27T09:00:00Z");

const blank: BusinessProfileInput = {
  brandName: "NoRush",
  legalName: "",
  phone: "",
  whatsapp: "",
  email: "",
  privacyEmail: "",
  hoursNote: "",
  social: { instagram: "", facebook: "", youtube: "", linkedin: "", x: "", pinterest: "" },
  addressStreet: "",
  addressLocality: "",
  addressCity: "",
  addressRegion: "",
  addressPostalCode: "",
  addressCountry: "IN",
  googleBusinessUrl: "",
  googleMapsUrl: "",
  openingHours: [],
  serviceArea: "",
  foundedYear: "",
  gstin: "",
  registrations: [],
  siteDescription: "",
  shareMediaId: "",
  aboutSummary: "",
  googleVerification: "",
  bingVerification: "",
};

describe("validateBusinessProfile", () => {
  it("accepts a nearly empty profile", () => {
    const result = validateBusinessProfile(blank, TODAY);
    expect(result.ok).toBe(true);
  });

  it("keeps a complete profile, tidied", () => {
    const result = validateBusinessProfile(
      {
        ...blank,
        phone: "+91 98765 43210",
        email: " Hello@NoRushTrips.com ",
        social: { ...blank.social, instagram: "https://instagram.com/norushtrips" },
        addressPostalCode: "110001",
        openingHours: [{ day: "monday", opens: "10:00", closes: "19:00" }],
        foundedYear: "2025",
        gstin: "07aaacn1234f1z5",
        registrations: [{ name: "Ministry of Tourism", number: "MOT-123" }],
        googleVerification: '<meta name="google-site-verification" content="abc123" />',
      },
      TODAY,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value).toMatchObject({
      email: "hello@norushtrips.com",
      gstin: "07AAACN1234F1Z5",
      foundedYear: 2025,
      googleVerification: "abc123",
      social: { instagram: "https://instagram.com/norushtrips", facebook: null },
    });
  });

  it.each([
    [{ brandName: " " }, "brandName"],
    [{ phone: "98765 43210" }, "phone"],
    [{ whatsapp: "+91 12" }, "whatsapp"],
    [{ email: "hello@" }, "email"],
    [{ googleMapsUrl: "http://maps.google.com" }, "googleMapsUrl"],
    [{ social: { ...blank.social, x: "x.com/norush" } }, "social.x"],
    [{ addressPostalCode: "1100" }, "addressPostalCode"],
    [{ foundedYear: "2030" }, "foundedYear"],
    [{ gstin: "ABC" }, "gstin"],
    [
      { openingHours: [{ day: "monday", opens: "19:00", closes: "10:00" }] },
      "openingHours.0.closes",
    ],
    [{ registrations: [{ name: "", number: "123" }] }, "registrations.0.name"],
  ])("reports %o on %s", (change, field) => {
    const result = validateBusinessProfile({ ...blank, ...change } as BusinessProfileInput, TODAY);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[field]).toBeTruthy();
  });
});

describe("verificationCode", () => {
  it("takes the code from a pasted meta tag or keeps a bare code", () => {
    expect(verificationCode('<meta name="msvalidate.01" content="XYZ789" />')).toBe("XYZ789");
    expect(verificationCode(" XYZ789 ")).toBe("XYZ789");
    expect(verificationCode("")).toBeNull();
  });
});
