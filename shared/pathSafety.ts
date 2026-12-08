import * as fs from "fs/promises";
import * as path from "path";

export function isPathInside(parentDir: string, candidatePath: string): boolean {
  const resolvedParent = path.resolve(parentDir);
  const resolvedCandidate = path.resolve(candidatePath);
  return (
    resolvedCandidate === resolvedParent ||
    resolvedCandidate.startsWith(`${resolvedParent}${path.sep}`)
  );
}

export function isValidSubfolderName(value: string): boolean {
  if (!value || value.trim().length === 0) {
    return false;
  }
  // Windows-style input is rejected on every platform, so a folder name means the
  // same thing on Windows and POSIX: backslash separators and drive letters.
  if (value.includes("\\") || /^[A-Za-z]:/.test(value)) {
    return false;
  }
  if (path.isAbsolute(value)) {
    return false;
  }
  const normalized = path.normalize(value);
  if (normalized === "." || normalized.startsWith(`..${path.sep}`) || normalized === "..") {
    return false;
  }
  const segments = normalized.split(path.sep);
  if (segments.some((seg) => seg === ".." || seg === "." || seg.length === 0)) {
    return false;
  }
  // Windows reserves device names (CON, NUL, COM1, ...) in every directory and
  // strips trailing dots and spaces from each segment, so a segment doing
  // either cannot name the same folder on Windows and POSIX.
  if (segments.some((seg) => !isPortableSegment(seg))) {
    return false;
  }
  return true;
}

const WINDOWS_RESERVED_NAMES: ReadonlySet<string> = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  ...Array.from({ length: 9 }, (_, i) => `COM${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `LPT${i + 1}`),
]);

function isPortableSegment(segment: string): boolean {
  if (segment.endsWith(".") || segment.endsWith(" ")) {
    return false;
  }
  // The reservation applies to the part before the first dot ("CON.txt"
  // still names the console device on Windows).
  const base = segment.split(".", 1)[0].toUpperCase();
  return !WINDOWS_RESERVED_NAMES.has(base);
}

export function sanitizeSubfolderName(value: string, fallback: string): string {
  if (isValidSubfolderName(value)) {
    return path.normalize(value);
  }
  return fallback;
}

export async function resolveUniqueFilePath(targetDir: string, filename: string): Promise<string> {
  const candidate = path.join(targetDir, filename);
  try {
    await fs.access(candidate);
  } catch {
    return candidate;
  }

  const extIndex = filename.lastIndexOf(".");
  const stem = extIndex > 0 ? filename.slice(0, extIndex) : filename;
  const ext = extIndex > 0 ? filename.slice(extIndex) : "";

  for (let i = 2; i <= 99; i++) {
    const uniquePath = path.join(targetDir, `${stem}-${i}${ext}`);
    try {
      await fs.access(uniquePath);
    } catch {
      return uniquePath;
    }
  }

  return candidate;
}
