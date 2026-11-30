import { describe, expect, it } from "vitest";
import { MAX_STORY_QUOTE, validateStory } from "./story";

const input = {
  quote: "  By day four the woman at the bakery had stopped asking what I wanted.  ",
  travellerName: "",
  place: " Kyoto, Japan ",
  tourId: "",
  mediaId: "",
  position: "",
};

describe("validateStory", () => {
  it("trims the words and place, and leaves empty optional fields empty", () => {
    const result = validateStory(input);
    expect(result).toEqual({
      ok: true,
      value: {
        quote: "By day four the woman at the bakery had stopped asking what I wanted.",
        travellerName: null,
        place: "Kyoto, Japan",
        tourId: null,
        mediaId: null,
        position: 0,
      },
    });
  });

  it("requires the words and where they stayed", () => {
    const result = validateStory({ ...input, quote: " ", place: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["place", "quote"]);
  });

  it("limits the words to the maximum length", () => {
    const result = validateStory({ ...input, quote: "a".repeat(MAX_STORY_QUOTE + 1) });
    expect(result.ok).toBe(false);
  });

  it("accepts a whole-number order and rejects anything else", () => {
    expect(validateStory({ ...input, position: "2" })).toMatchObject({ ok: true, value: { position: 2 } });
    expect(validateStory({ ...input, position: "1.5" }).ok).toBe(false);
  });
});
