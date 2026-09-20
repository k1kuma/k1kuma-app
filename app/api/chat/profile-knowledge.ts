import profile from '@/content/profile.json'

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

function formatLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, character => character.toUpperCase())
}

function formatKnowledge(value: JsonValue, depth = 1): string[] {
  if (value === null) return []

  if (Array.isArray(value)) {
    return value.flatMap(item => {
      if (typeof item === 'object' && item !== null) {
        return formatKnowledge(item, depth + 1)
      }
      return [`- ${String(item)}`]
    })
  }

  if (typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => {
      if (key === 'public' || child === null) return []

      if (typeof child === 'object') {
        return [`${'#'.repeat(Math.min(depth, 6))} ${formatLabel(key)}`, ...formatKnowledge(child, depth + 1)]
      }

      return [`- **${formatLabel(key)}:** ${String(child)}`]
    })
  }

  return [`- ${String(value)}`]
}

export const knowledgeBase = formatKnowledge(profile as JsonValue).join('\n')