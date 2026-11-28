import { FEATURED, ARCHIVE } from './projects'

export const PROJECT_COUNT = FEATURED.length + ARCHIVE.length

export const HERO = {
  available: true,
  statusKey: 'hero.status.available',
  claimKey: 'hero.claim',
  contextKey: 'hero.context',
  stats: [
    { valueKey: 'hero.stats.years.value', labelKey: 'hero.stats.years.label' },
    { value: PROJECT_COUNT, labelKey: 'hero.stats.projects.label' },
    { valueKey: 'hero.stats.talks.value', labelKey: 'hero.stats.talks.label' },
  ],
}
