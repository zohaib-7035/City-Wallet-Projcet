import type { ContextState } from "@/lib/types"

/**
 * Compare two ContextState objects and return the tags that are new in `next`.
 * We compare the composite_state string and the derived context_tags to detect
 * meaningful changes (new weather condition, demand drop, event signal flip).
 */
export function diffContext(
  prev: ContextState,
  next: ContextState
): { changed: boolean; newTags: string[] } {
  if (prev.composite_state === next.composite_state) {
    return { changed: false, newTags: [] }
  }

  // Extract tags from context_hash (stored as JSON string by contextSensor)
  function tags(ctx: ContextState): string[] {
    try {
      const parsed = JSON.parse(ctx.context_hash) as {
        context_tags?: string[]
      }
      return parsed.context_tags ?? []
    } catch {
      return []
    }
  }

  const prevTags = new Set(tags(prev))
  const nextTags = tags(next)
  const newTags = nextTags.filter((t) => !prevTags.has(t))

  return { changed: true, newTags }
}
