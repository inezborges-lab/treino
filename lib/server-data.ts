import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { normalizeCatalog, type Translation } from "./catalog";
import { createMedia, mediaMode } from "./media";

const root = process.cwd();
const read = (file: string): unknown => JSON.parse(readFileSync(path.join(root, file), "utf8"));
export const exercises = normalizeCatalog(read("data/exercises.json"));
export interface LocaleEntry { locale: string; nativeName: string; path: string }
const index = read("data/i18n/index.json") as { locales: LocaleEntry[] };
export const locales = [{locale:"en",nativeName:"English", path:""}, ...index.locales.filter(l => /^[a-z]{2}(?:-[A-Z]{2})?$/.test(l.locale) && existsSync(path.join(root, "data/i18n", l.locale + ".json")))];
export function getTranslation(locale: string): Translation | undefined {
  if (locale === "en" || !locales.some(l => l.locale === locale)) return;
  return read("data/i18n/" + locale + ".json") as Translation;
}
const mode = mediaMode();
const imported = path.join(root, "movekit/catalog.json");
const resolve = createMedia(mode, mode === "preview" ? exercises : existsSync(imported) ? read("movekit/catalog.json") : []);
export function getMedia(ex: { id: string; slug: string }) {
  const media = resolve(ex);
  if (!media || mode === "preview") return media;
  return [media.videoUrl, media.posterUrl].every(url => existsSync(path.join(root, "public", url.slice(1)))) ? media : null;
}
