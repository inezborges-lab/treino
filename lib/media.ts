import { createExerciseMediaResolver, type ResolvedExerciseMedia } from "movekit";
import type { Exercise } from "./catalog.ts";

export function mediaMode(env: Pick<NodeJS.ProcessEnv, string> = process.env): "local" | "preview" {
  if (env.VERCEL_ENV === "production" || env.MOVEKIT_DEPLOY_STAGE === "production") return "local";
  if (env.NODE_ENV === "development" || env.MOVEKIT_DEPLOY_STAGE === "staging") return "preview";
  return "local";
}
export function createMedia(mode: "local" | "preview", catalog: unknown) {
  const resolver = createExerciseMediaResolver({
    mode, catalog, localBaseUrl: "/movekit", fallbackToPreview: false, isProduction: mode === "local"
  });
  return (exercise: Pick<Exercise, "id" | "slug">): ResolvedExerciseMedia | null => {
    if (!resolver.has(exercise)) return null;
    const media = resolver.resolve(exercise);
    if (mode === "local") {
      const safe = (url: string) => /^\/movekit\/[a-zA-Z0-9._-]+$/.test(url) && !url.endsWith("/..") && !url.endsWith("/.");
      if (media.isPreview || media.id !== exercise.id || media.slug !== exercise.slug || !safe(media.videoUrl) || !safe(media.posterUrl)) return null;
    }
    return media;
  };
}
