const COLORS = ['#d98a1f', '#4f8a34', '#c0452b', '#f2e8c9', '#5b7fd1'] as const;
interface Piece { x: number; y: number; s: number; v: number; d: number; c: string }

/** Короткий залп конфетти на временном canvas поверх страницы. */
export function confetti(frames = 240): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.className = 'fx';
  c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const ctx = c.getContext('2d');
  if (!ctx) { c.remove(); return; }
  const rnd = (n: number): number => Math.random() * n;
  const pieces: Piece[] = Array.from({ length: 140 }, () => ({
    x: rnd(c.width), y: -20 - rnd(c.height * 0.5), s: 4 + rnd(6), v: 2 + rnd(4), d: rnd(2) - 1, c: COLORS[Math.floor(rnd(COLORS.length))] ?? '#fff',
  }));
  let f = 0;
  const tick = (): void => {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of pieces) { p.y += p.v; p.x += p.d; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); }
    if (++f < frames) requestAnimationFrame(tick); else c.remove();
  };
  tick();
}
