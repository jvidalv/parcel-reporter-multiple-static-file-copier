import { cp, readFile } from "node:fs/promises";
import path from "node:path";
import { Reporter } from "@parcel/plugin";

const CONFIG_KEY = "multipleStaticFileCopier";

export interface CopyEntry {
  /** File or folder to copy, relative to the project root. */
  origin: string;
  /** Target path, relative to the project root. */
  destination: string;
}

const isCopyEntry = (value: unknown): value is CopyEntry =>
  typeof value === "object" &&
  value !== null &&
  "origin" in value &&
  typeof value.origin === "string" &&
  "destination" in value &&
  typeof value.destination === "string";

const errorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

/**
 * Reads and validates the copy entries from the project's package.json.
 * Throws with a readable message when the config is missing or malformed.
 */
export const readConfig = async (projectRoot: string): Promise<CopyEntry[]> => {
  const raw = await readFile(path.join(projectRoot, "package.json"), "utf8");
  const pkg: unknown = JSON.parse(raw);
  const config =
    typeof pkg === "object" && pkg !== null && CONFIG_KEY in pkg
      ? pkg[CONFIG_KEY]
      : undefined;

  if (config === undefined) {
    throw new Error(`Missing property "${CONFIG_KEY}" in package.json.`);
  }
  if (!Array.isArray(config)) {
    throw new Error(
      `Property "${CONFIG_KEY}" in package.json must be an array.`,
    );
  }

  return config.map((entry, index) => {
    if (!isCopyEntry(entry)) {
      throw new Error(
        `Entry ${index} of "${CONFIG_KEY}" must be an object with string "origin" and "destination".`,
      );
    }
    return entry;
  });
};

export default new Reporter({
  async report({ event, options, logger }) {
    if (event.type !== "buildSuccess") return;

    let entries: CopyEntry[];
    try {
      entries = await readConfig(options.projectRoot);
    } catch (err) {
      logger.error({ message: `❌ ${errorMessage(err)}` });
      return;
    }

    for (const { origin, destination } of entries) {
      try {
        await cp(
          path.resolve(options.projectRoot, origin),
          path.resolve(options.projectRoot, destination),
          { recursive: true, force: true },
        );
        logger.info({ message: `✅ Copied ${origin} → ${destination}` });
      } catch (err) {
        logger.error({
          message: `🚨 Failed to copy ${origin} → ${destination}: ${errorMessage(err)}`,
        });
      }
    }
  },
});
