import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const appDirectory = path.resolve(scriptDirectory, "..");
const repositoryDirectory = path.resolve(appDirectory, "../../..");
const sourceDirectory = path.join(repositoryDirectory, "public", "images", "team");
const destinationDirectory = path.join(appDirectory, "public", "images", "team");

await mkdir(destinationDirectory, { recursive: true });

let entries;
try {
  entries = await readdir(sourceDirectory, { withFileTypes: true });
} catch {
  console.warn("[team-images] Source folder is unavailable; portrait placeholders will be used.");
  process.exit(0);
}

const images = entries.filter(
  (entry) => entry.isFile() && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name),
);

await Promise.all(
  images.map((entry) =>
    copyFile(
      path.join(sourceDirectory, entry.name),
      path.join(destinationDirectory, entry.name),
    ),
  ),
);

console.log(`[team-images] Synced ${images.length} team portrait(s) into the Next.js public directory.`);
