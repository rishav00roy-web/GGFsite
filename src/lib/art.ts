/**
 * Responsive sources for the ink drawings in public/art. Each drawing has a full-size file
 * and a smaller "-<width>.webp" copy for phones, so a phone never downloads the desktop size.
 */
const sizes: [prefix: string, full: number, small: number][] = [
  ["projector-ink", 2400, 1000],
  ["projector-", 1800, 1000],
  ["story-", 1120, 800],
  ["vignette-", 1280, 800],
];

export function art(name: string) {
  const [, full, small] = sizes.find(([p]) => name.startsWith(p)) ?? [name, 0, 0];
  const src = `/art/${name}.webp`;
  if (!full) return { src };
  return { src, srcSet: `/art/${name}-${small}.webp ${small}w, ${src} ${full}w` };
}
