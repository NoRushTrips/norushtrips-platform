// Site settings (ADR-013): website-wide choices edited in the admin, such as the homepage hero.
import { optional, type Result } from "./validation";

export type HomeSettingsInput = { heroMediaId: string; heroVideoId: string };
export type ValidHomeSettings = { heroMediaId: string | null; heroVideoId: string | null };

/** Both are optional: without an image the bundled one is shown; the video is an extra. */
export function validateHomeSettings(input: HomeSettingsInput): Result<ValidHomeSettings> {
  return {
    ok: true,
    value: { heroMediaId: optional(input.heroMediaId), heroVideoId: optional(input.heroVideoId) },
  };
}
