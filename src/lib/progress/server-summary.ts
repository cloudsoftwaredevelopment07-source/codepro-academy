import { ALL_LESSONS, LESSONS_BY_SLUG } from "@/content";
import { isMissingRelationError } from "@/lib/auth/profile";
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
    const completedSet = new Set<string>();
    const activityDays = new Set<string>();
    let latestLessonSlug: string | null = null;

    const { data: lessonRows, error: lessonErr } = await supabase
      .from("user_lesson_progress")
      .select("lesson_slug, module_slug, completed, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (!lessonErr && lessonRows) {
      for (const row of lessonRows) {
        if (!latestLessonSlug && typeof row.lesson_slug === "string") {
          latestLessonSlug = row.lesson_slug;
        }
        if (row.completed && typeof row.lesson_slug === "string") {
          completedSet.add(row.lesson_slug);
        }
        if (typeof row.updated_at === "string") {
          activityDays.add(row.updated_at.slice(0, 10));
        }
      }
    } else if (lessonErr && isMissingRelationError(lessonErr)) {
      const { data: legacyRows } = await supabase
        .from("user_progress")
        .select("module_slug, lesson_slug, completed, last_activity_at")
        .eq("user_id", userId)
        .order("last_activity_at", { ascending: false });

      for (const row of legacyRows ?? []) {
        if (!latestLessonSlug && typeof row.lesson_slug === "string") {
          latestLessonSlug = row.lesson_slug;
        }
        if (row.completed && typeof row.lesson_slug === "string") {
          completedSet.add(row.lesson_slug);
        }
        if (typeof row.last_activity_at === "string") {
          activityDays.add(row.last_activity_at.slice(0, 10));
        }
      }
    }

    let lastModuleSlug = DEFAULT_FIRST_MODULE_SLUG;
    let lastLessonSlug = DEFAULT_FIRST_LESSON_SLUG;
    let lastLessonTitle = DEFAULT_FIRST_LESSON_TITLE;

    if (latestLessonSlug && LESSONS_BY_SLUG[latestLessonSlug]) {
      const resolved = LESSONS_BY_SLUG[latestLessonSlug]!;
      lastModuleSlug = resolved.moduleSlug;
      lastLessonSlug = resolved.slug;
      lastLessonTitle = resolved.title;
    } else if (completedSet.size > 0) {
      const nextPending = ALL_LESSONS.find((lesson) => !completedSet.has(lesson.slug));
      if (nextPending) {
        lastModuleSlug = nextPending.moduleSlug;
        lastLessonSlug = nextPending.slug;
        lastLessonTitle = nextPending.title;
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
