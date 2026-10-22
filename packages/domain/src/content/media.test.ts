import { describe, expect, it } from "vitest";
import { validateMediaFile, validateMediaUpload } from "./media";

const MB = 1024 * 1024;

describe("validateMediaFile", () => {
  it("accepts images up to 10 MB and videos up to 50 MB", () => {
    expect(validateMediaFile({ type: "image/png", size: 10 * MB })).toEqual({
      ok: true,
      value: { kind: "image", type: "image/png", extension: "png" },
    });
    expect(validateMediaFile({ type: "video/mp4", size: 50 * MB })).toEqual({
      ok: true,
      value: { kind: "video", type: "video/mp4", extension: "mp4" },
    });
  });

  it.each([
    [{ type: "image/jpeg", size: 0 }],
    [{ type: "image/jpeg", size: 10 * MB + 1 }],
    [{ type: "video/webm", size: 50 * MB + 1 }],
    [{ type: "image/svg+xml", size: 100 }],
    [{ type: "video/quicktime", size: 100 }],
    [{ type: "application/pdf", size: 100 }],
  ])("rejects %o", (input) => {
    const result = validateMediaFile(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.file).toBeTruthy();
  });
});

describe("validateMediaUpload", () => {
  it("requires alt text and keeps positive dimensions only", () => {
    const base = { kind: "image" as const, credit: " ", width: "1600", height: "0" };
    expect(validateMediaUpload({ ...base, altText: "  " }).ok).toBe(false);
    expect(validateMediaUpload({ ...base, altText: " Tea gardens " })).toEqual({
      ok: true,
      value: { kind: "image", altText: "Tea gardens", credit: null, width: 1600, height: null },
    });
  });
});
