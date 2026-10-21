export interface ChapterBounds {
  start: number
  end: number
  holdEnd: number
}
export function measureBounds(sections: HTMLElement[], total: number): ChapterBounds[] {
  return sections.map((section, index) => ({
    start: section.offsetTop / total,
    end: (sections[index + 1]?.offsetTop ?? section.offsetTop + section.offsetHeight) / total,
    holdEnd: (section.offsetTop + section.offsetHeight - innerHeight) / total,
  }))
}
export const clamp = (value: number) => Math.max(0, Math.min(1, value))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}
