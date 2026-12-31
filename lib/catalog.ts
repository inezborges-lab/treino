export interface Exercise {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string[];
  movementPattern: string[];
  difficulty: string;
  met: number;
  mechanic: string | null;
  forceType: string;
  isUnilateral: boolean;
}

const arrays = ["aliases", "primaryMuscles", "secondaryMuscles", "equipment", "movementPattern"] as const;
const strings = ["id", "slug", "name", "difficulty", "forceType"] as const;
function record(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
export function normalizeCatalog(source: unknown): Exercise[] {
  const rows = Array.isArray(source) ? source : record(source) ? source.exercises : null;
  if (!Array.isArray(rows) || !rows.length) throw new Error("MoveKit catalogue is missing exercises");
  const ids = new Set<string>(), slugs = new Set<string>();
  return rows.map((row: unknown) => {
    if (!record(row)) throw new Error("Invalid exercise");
    for (const k of strings) if (typeof row[k] !== "string" || !row[k]) throw new Error("Invalid " + k);
    for (const k of arrays) if (!Array.isArray(row[k]) || !(row[k] as unknown[]).every(v => typeof v === "string")) throw new Error("Invalid " + k);
    if (typeof row.met !== "number" || !Number.isFinite(row.met) || !(typeof row.mechanic === "string" || row.mechanic === null) || typeof row.isUnilateral !== "boolean") throw new Error("Invalid exercise metadata");
    const id = row.id as string, slug = row.slug as string;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || ids.has(id) || slugs.has(slug)) throw new Error("Invalid or duplicate canonical key: " + slug);
    ids.add(id); slugs.add(slug);
    return {
      id, slug, name: row.name as string, aliases: row.aliases as string[],
      primaryMuscles: row.primaryMuscles as string[], secondaryMuscles: row.secondaryMuscles as string[],
      equipment: row.equipment as string[], movementPattern: row.movementPattern as string[],
      difficulty: row.difficulty as string, met: row.met, mechanic: row.mechanic,
      forceType: row.forceType as string, isUnilateral: row.isUnilateral
    };
  });
}
export interface Translation {
  locale: string;
  exercises: Record<string, { name: string; aliases?: string[] }>;
  muscles?: Record<string, string>;
  equipment?: Record<string, string>;
  movementPatterns?: Record<string, string>;
  difficulties?: Record<string, string>;
}
export function localize(ex: Exercise, t?: Translation): Exercise {
  const row = t?.exercises[ex.slug];
  const map = (values: string[], dict?: Record<string, string>) => values.map(v => dict?.[v] ?? v);
  return {...ex,
    name: row?.name ?? ex.name, aliases: [...ex.aliases, ...(row?.aliases ?? [])],
    primaryMuscles: map(ex.primaryMuscles, t?.muscles), secondaryMuscles: map(ex.secondaryMuscles, t?.muscles),
    equipment: map(ex.equipment, t?.equipment), movementPattern: map(ex.movementPattern, t?.movementPatterns),
    difficulty: t?.difficulties?.[ex.difficulty] ?? ex.difficulty
  };
}
export function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}
