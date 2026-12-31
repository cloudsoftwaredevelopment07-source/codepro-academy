import { isMissingRelationError } from "@/lib/auth/profile";
import { ROADMAP_MODULES } from "@/lib/curriculum/roadmap";
import { createClient } from "@/lib/supabase/server";

export interface StudentProgressSummary {
  completedSlugs: string[];
  lastModuleSlug: string;
  lastLessonSlug: string;
  lastLessonTitle: string;
  streakDays: number;
  issuedBadgesCount: number;
}

const DEFAULT_FIRST_MODULE_SLUG = "m0-pensamiento-computacional";
const DEFAULT_FIRST_LESSON_SLUG = "pensamiento-computacional-y-descomposicion";
const DEFAULT_FIRST_LESSON_TITLE = "Pensamiento Computacional y Descomposición";

export async function getStudentProgressSummary(
  userId: string | null,
): Promise<StudentProgressSummary> {
  const fallback: StudentProgressSummary = {
    completedSlugs: [],
    lastModuleSlug: DEFAULT_FIRST_MODULE_SLUG,
    lastLessonSlug: DEFAULT_FIRST_LESSON_SLUG,
    lastLessonTitle: DEFAULT_FIRST_LESSON_TITLE,
    streakDays: 0,
    issuedBadgesCount: 0,
  };

  if (!userId) return fallback;

  const supabase = await createClient();
  if (!supabase) return fallback;

  try {
    const { data, error } = await supabase
      .from("user_progress")
      .select("module_slug, lesson_slug, completed, last_activity_at")
      .eq("user_id", userId)
      .order("last_activity_at", { ascending: false });

    if (error) {
      if (isMissingRelationError(error)) return fallback;
      return fallback;
    }

    const rows = data ?? [];
    const completedSet = new Set<string>();
    const activityDays = new Set<string>();

    for (const row of rows) {
      if (row.completed && typeof row.lesson_slug === "string") {
        completedSet.add(row.lesson_slug);
      }
      if (typeof row.last_activity_at === "string") {
        activityDays.add(row.last_activity_at.slice(0, 10));
      }
    }

    const latest = rows.find(
      (row) => typeof row.module_slug === "string" && typeof row.lesson_slug === "string",
    );

    let lastModuleSlug = DEFAULT_FIRST_MODULE_SLUG;
    let lastLessonSlug = DEFAULT_FIRST_LESSON_SLUG;
    let lastLessonTitle = DEFAULT_FIRST_LESSON_TITLE;

    if (latest?.module_slug && latest?.lesson_slug) {
      const mod = ROADMAP_MODULES.find((m) => m.slug === latest.module_slug);
      const lesson = mod?.sections
        .flatMap((s) => s.lessons)
        .find((l) => l.slug === latest.lesson_slug);
      if (mod && lesson) {
        lastModuleSlug = mod.slug;
        lastLessonSlug = lesson.slug;
        lastLessonTitle = lesson.title;
      }
    } else if (completedSet.size > 0) {
      const all = ROADMAP_MODULES.flatMap((mod) =>
        mod.sections.flatMap((sec) =>
          sec.lessons.map((lesson) => ({ modSlug: mod.slug, lesson })),
        ),
      );
      const nextPending = all.find((item) => !completedSet.has(item.lesson.slug));
      if (nextPending) {
        lastModuleSlug = nextPending.modSlug;
        lastLessonSlug = nextPending.lesson.slug;
        lastLessonTitle = nextPending.lesson.title;
      }
    }

    let issuedBadgesCount = 0;
    const { count, error: credError } = await supabase
      .from("issued_credentials")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId);
    if (!credError && typeof count === "number") {
      issuedBadgesCount = count;
    }

    return {
      completedSlugs: Array.from(completedSet),
      lastModuleSlug,
      lastLessonSlug,
      lastLessonTitle,
      streakDays: activityDays.size,
      issuedBadgesCount,
    };
  } catch {
    return fallback;
  }
}
