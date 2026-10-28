import { describe, expect, it } from "vitest";
import { validateHomeSettings, type HomeSettingsInput } from "./site-settings";

const blank: HomeSettingsInput = {
  heroMediaId: "",
  heroVideoId: "",
  ideaHeading: "",
  ideaText: "",
  ideaMediaId: "",
  ideaMoments: [],
};

describe("validateHomeSettings", () => {
  it("accepts an empty form and always returns three moments", () => {
    const result = validateHomeSettings(blank);
    expect(result).toEqual({
      ok: true,
      value: {
        heroMediaId: null,
        heroVideoId: null,
        ideaHeading: null,
        ideaText: null,
        ideaMediaId: null,
        ideaMoments: [
          { mediaId: null, caption: null },
          { mediaId: null, caption: null },
          { mediaId: null, caption: null },
        ],
      },
    });
  });

  it("trims the words and keeps the chosen photos", () => {
    const result = validateHomeSettings({
      ...blank,
      ideaHeading: "  More time where it matters.  ",
      ideaMediaId: "a",
      ideaMoments: [{ mediaId: "b", caption: " Stay a little longer " }],
    });
    expect(result.ok && result.value.ideaHeading).toBe("More time where it matters.");
    expect(result.ok && result.value.ideaMediaId).toBe("a");
    expect(result.ok && result.value.ideaMoments[0]).toEqual({
      mediaId: "b",
      caption: "Stay a little longer",
    });
  });

  it("reports words that are too long", () => {
    const result = validateHomeSettings({
      ...blank,
      ideaHeading: "x".repeat(81),
      ideaText: "x".repeat(281),
      ideaMoments: [
        { mediaId: "", caption: "" },
        { mediaId: "", caption: "x".repeat(41) },
      ],
    });
    expect(result).toEqual({
      ok: false,
      errors: {
        ideaHeading: "At most 80 characters.",
        ideaText: "At most 280 characters.",
        "ideaMoments.1.caption": "At most 40 characters.",
      },
    });
  });
});
