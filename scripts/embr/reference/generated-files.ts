import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export function writeGeneratedFile(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

export function ensureCategory(directory: string, label: string) {
  if (existsSync(directory)) return;
  writeGeneratedFile(
    join(directory, "_category_.json"),
    JSON.stringify({ label, link: { type: "generated-index" } }),
  );
}

export const frontMatter = (fields: Record<string, string>) =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join("\n")}\n---\n\n`;
