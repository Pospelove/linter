import fs from "fs";
import path from "path";
import { BaseFileSource } from "./base-file-source.js";
import { matchGlob } from "./glob.js";

/**
 * Returns the files on disk under the repo root, without git.
 * Typical use: a build without .git (a docker build).
 *
 * Options:
 *   include — glob pattern(s) to include (e.g. ["**\/*.ts"]). Omit to include all.
 *   exclude — glob pattern(s) to exclude (e.g. ["**\/node_modules/**", ".git/**"]).
 *             A directory one of them matches with a trailing "/" is not walked.
 */
export class FileSystemSource extends BaseFileSource {
  #includePatterns: string[];
  #excludePatterns: string[];

  constructor(repoRoot: string, options: Record<string, unknown> = {}) {
    super(repoRoot, options);
    this.#includePatterns = patterns(options["include"]);
    this.#excludePatterns = patterns(options["exclude"]);
    this.name = "Files on disk";
  }

  override async resolve(): Promise<string[]> {
    const files: string[] = [];
    await this.#walk("", files);
    return files.map((rel) => path.resolve(this.repoRoot, rel));
  }

  async #walk(rel: string, files: string[]): Promise<void> {
    const entries = await fs.promises.readdir(path.join(this.repoRoot, rel), { withFileTypes: true });
    entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      const child = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (this.#excludePatterns.some((p) => matchGlob(p, `${child}/`))) continue;
        await this.#walk(child, files);
      } else if (entry.isFile()) {
        if (this.#includePatterns.length > 0 && !this.#includePatterns.some((p) => matchGlob(p, child))) continue;
        if (this.#excludePatterns.some((p) => matchGlob(p, child))) continue;
        files.push(child);
      }
    }
  }

  static override getHelp() {
    return {
      name: "FileSystemSource",
      description: "All files on disk under the repo root, no git needed. Typical use: a build without .git (a docker build).",
      options: "include — glob pattern(s) to include (e.g. [\"**/*.ts\"]); exclude — glob pattern(s) to exclude (e.g. [\"**/node_modules/**\", \".git/**\"]); a directory an exclude matches with a trailing \"/\" is not walked",
    };
  }
}

function patterns(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((p): p is string => typeof p === "string");
  return typeof value === "string" ? [value] : [];
}
