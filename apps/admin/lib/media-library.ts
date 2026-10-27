// The media library as forms and the media picker see it: folders plus files. Plain data and
// helpers only, safe to import in client components.
import type { MediaFolder, MediaPickerItem } from "@norush/database";

export type MediaLibrary = { folders: MediaFolder[]; items: MediaPickerItem[] };

/** The folder and its parents, top first: [Japan, Kyoto]. */
export function folderTrail(folders: MediaFolder[], id: string | null): MediaFolder[] {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const trail: MediaFolder[] = [];
  for (let f = id ? byId.get(id) : undefined; f; f = f.parentId ? byId.get(f.parentId) : undefined)
    trail.unshift(f);
  return trail;
}

/** "Japan / Kyoto"; empty for the top level. */
export function folderPath(folders: MediaFolder[], id: string | null): string {
  return folderTrail(folders, id)
    .map((f) => f.name)
    .join(" / ");
}

/** Every folder with its full path, sorted by path, e.g. for a "Move to folder" list. */
export function folderOptions(folders: MediaFolder[]): { id: string; label: string }[] {
  return folders
    .map((f) => ({ id: f.id, label: folderPath(folders, f.id) }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Folders directly inside a folder (null = top level), by name. */
export function childFolders(folders: MediaFolder[], parentId: string | null): MediaFolder[] {
  return folders
    .filter((f) => f.parentId === parentId)
    .sort((a, b) => a.name.localeCompare(b.name));
}
