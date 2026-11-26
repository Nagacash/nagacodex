/** Timeline label positions for desktop pinned scroll (px along master timeline). */
export const sectionTimelineLabels = {
  0: 0,
  1: 800,
  2: 1400,
  3: 2100,
  4: 2800,
  5: 3500,
  6: 4200,
  7: 4900,
  8: 5600,
  9: 6300,
  10: 7100,
  11: 8100,
  12: 8800,
} as const;

/** Matches HomePage TransitionSection children count. */
export const sectionCount = 13;

/** Static accent colors — avoids DOM reads on every sidebar render */
export const sectionAccentColors = [
  '#00FF88', // hero
  '#00FF88', // offer
  '#BD00FF', // case studies
  '#D4A843', // truequill
  '#FF6B35', // who
  '#BD00FF', // work
  '#D4A843', // philosophy
  '#D4A843', // showcase
  '#D4A843', // ecosystem
  '#D4A843', // woodland360
  '#D4A843', // naga studio
  '#D4A843', // naga radio
  '#3B82F6', // contact
] as const;

export const sectionNavLabels = [
  '01 // HERO',
  '02 // OFFER',
  '03 // CASES',
  '04 // TRUEQUILL',
  '05 // WHO',
  '06 // WORK',
  '07 // PHILOSOPHY',
  '08 // SHOWCASE',
  '09 // ECOSYSTEM',
  '10 // PODCAST',
  '11 // STUDIO',
  '12 // RADIO',
  '13 // CONTACT',
] as const;

export function getSectionAccentColor(index: number): string {
  return sectionAccentColors[index] ?? '#00FF88';
}
