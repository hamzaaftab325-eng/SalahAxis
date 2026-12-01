import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
const limit = 64 * 1024 * 1024;
// For local candidate validation. Production adapter must use trusted deployment files.
export function localReader(root) {
  return async (path) => {
    if (
      !/^(boundaries\/(manifest\.json|[0-9]{6}\.json\.gz)|cities\/(manifest\.json|[a-f0-9]{2}\.json\.gz))$/.test(
        path,
      )
    )
      throw new Error("Invalid dataset path");
    const raw = await readFile(join(root, path));
    if (raw.length > limit) throw new Error("Compressed input exceeds budget");
    return path.endsWith(".gz")
      ? gunzipSync(raw, { maxOutputLength: limit })
      : raw;
  };
}
