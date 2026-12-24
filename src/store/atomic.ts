import { randomBytes } from "node:crypto";
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeSync,
} from "node:fs";
import { dirname, join } from "node:path";

/**
 * Atomically write UTF-8 text to `targetPath` using a sibling temporary file + fsync + rename.
 * Handles Windows cross-handle replacement gracefully and leaves no partial writes on crash.
 */
export function writeTextFileAtomic(targetPath: string, content: string): void {
  const dir = dirname(targetPath);
  mkdirSync(dir, { recursive: true });

  const suffix = `${process.pid}.${Date.now()}.${randomBytes(4).toString("hex")}.tmp`;
  const tempPath = join(dir, `.${targetPath.split(/[\\/]/).pop() ?? "data"}.${suffix}`);

  let fd: number | undefined;
  try {
    fd = openSync(tempPath, "w", 0o600);
    const buf = Buffer.from(content, "utf8");
    writeSync(fd, buf, 0, buf.byteLength);
    fsyncSync(fd);
    closeSync(fd);
    fd = undefined;

    try {
      renameSync(tempPath, targetPath);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === "EPERM" || code === "EACCES" || code === "EEXIST") {
        if (existsSync(targetPath)) {
          unlinkSync(targetPath);
        }
        renameSync(tempPath, targetPath);
      } else {
        throw err;
      }
    }
  } finally {
    if (fd !== undefined) {
      try {
        closeSync(fd);
      } catch {
        // ignore close failure during cleanup
      }
    }
    if (existsSync(tempPath)) {
      try {
        unlinkSync(tempPath);
      } catch {
        // ignore temp unlink failure
      }
    }
  }
}

export function readTextFileIfExists(targetPath: string): string | undefined {
  if (!existsSync(targetPath)) return undefined;
  return readFileSync(targetPath, "utf8");
}
