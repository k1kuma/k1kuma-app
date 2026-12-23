export const wrappedStats = [
  { id: 'commits', value: '95' },
  { id: 'repositories', value: '17' },
  { id: 'liveProjects', value: '2' },
] as const

export const wrappedTechnologies = ['TypeScript', 'React', 'Next.js', 'Python', 'Astro'] as const

export const restrictedContributions = '895'

const wrappedEnd = new Date('2027-04-01T00:00:00-04:00')

export function isWrappedFeatureActive(now = new Date()) {
  return now < wrappedEnd
}
