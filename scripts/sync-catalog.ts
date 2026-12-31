import { mkdir, writeFile, rename } from "node:fs/promises";
import { normalizeCatalog } from "../lib/catalog.ts";
const base = "https://cdn.jsdelivr.net/gh/movekit-dev/exercise-database@main/";
async function request(relative: string): Promise<unknown> {
  const r = await fetch(base + relative, {signal: AbortSignal.timeout(60000)});
  if (!r.ok) throw new Error("MoveKit " + relative + ": HTTP " + r.status);
  return r.json();
}
async function save(file: string, value: unknown) {
  const temp = file + ".tmp";
  await writeFile(temp, JSON.stringify(value) + "\n");
  await rename(temp, file);
}
await mkdir("data/i18n", {recursive: true});
const exercises = normalizeCatalog(await request("data/exercises.json"));
const index = await request("data/i18n/index.json") as {locales: {locale:string, path:string}[]};
if (!Array.isArray(index.locales)) throw new Error("Invalid MoveKit locale index");
const requested = (process.env.MOVEKIT_LOCALES || "pt-BR").split(",").map(x => x.trim());
const selected = index.locales.filter(x => requested.includes("all") || requested.includes(x.locale));
for (const locale of requested) if (locale !== "all" && !selected.some(x => x.locale === locale)) throw new Error("Unsupported locale: " + locale);
for (const item of selected) {
  if (!/^[a-z]{2}(?:-[A-Z]{2})?$/.test(item.locale) || item.path !== "data/i18n/" + item.locale + ".json") throw new Error("Invalid locale path");
  const raw = await request(item.path) as {locale:string; exercises:Record<string, unknown>};
  if (raw.locale !== item.locale || !raw.exercises || typeof raw.exercises !== "object") throw new Error("Invalid locale catalogue");
  await save(item.path, raw);
}
await save("data/i18n/index.json", index);
await save("data/exercises.json", exercises);
console.log("Stored " + exercises.length + " exercises; translations: " + selected.map(x => x.locale).join(", "));
