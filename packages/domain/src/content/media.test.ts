import { describe, expect, it } from "vitest";
import { validateMediaFile, validateMediaFolder, validateMediaUpload } from "./media";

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
      value: {
        kind: "image",
        altText: "Tea gardens",
        credit: null,
        folderId: null,
        width: 1600,
        height: null,
      },
    });
  });
});

describe("validateMediaFolder", () => {
  it("tidies the name and keeps the parent", () => {
    const parentId = "0f8fad5b-d9cb-469f-a165-70867728950e";
    expect(validateMediaFolder({ name: "  Japan   Kyoto ", parentId })).toEqual({
      ok: true,
      value: { name: "Japan Kyoto", parentId },
    });
    expect(validateMediaFolder({ name: "Japan", parentId: "" })).toEqual({
      ok: true,
      value: { name: "Japan", parentId: null },
    });
  });

  it.each(["", "   ", "Japan/Kyoto", "x".repeat(61)])("rejects %j", (name) => {
    expect(validateMediaFolder({ name, parentId: "" }).ok).toBe(false);
  });
});
