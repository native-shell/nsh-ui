// The wall of components in the browser: the kinds over it, the button that
// shows all of them on a phone, and one drawing after another playing by
// itself while the wall is in view and the pointer is elsewhere.

/** How long a drawing plays by itself, and how long until the next one, in milliseconds. */
const PLAY = 1600;
const NEXT = 900;

export function startWall(reduced: MediaQueryList) {
  const block = document.querySelector<HTMLElement>('[data-wall]');
  if (!block) return;
  const cells = [...block.querySelectorAll<HTMLElement>('.cell')];
  const choices = [...block.querySelectorAll<HTMLButtonElement>('[data-kind-choice]')];

  block.classList.add('can-choose');
  for (const b of choices)
    b.addEventListener('click', () => {
      const kind = b.dataset.kindChoice!;
      const change = () => {
        for (const c of choices) c.setAttribute('aria-pressed', String(c === b));
        for (const c of cells) c.hidden = kind !== '' && c.dataset.kind !== kind;
        block.classList.toggle('is-filtered', kind !== '');
      };
      change();
      if (reduced.matches) return;
      cells
        .filter((c) => !c.hidden)
        .forEach((c, i) => c.animate([{ opacity: 0, transform: 'scale(.96)' }, {}], { duration: 260, delay: Math.min(i, 14) * 18, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' }));
    });
  block.querySelector('[data-wall-more]')!.addEventListener('click', () => block.classList.add('is-whole'));

  // By themselves: only those on screen, never the same twice in a row.
  const seen = new Set<HTMLElement>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) seen[e.isIntersecting ? 'add' : 'delete'](e.target as HTMLElement);
    if (seen.size && !timer) step();
  }, { threshold: 0.9 });
  let timer = 0;
  let last: HTMLElement | null = null;
  const step = () => {
    timer = 0;
    last?.classList.remove('is-live');
    if (!seen.size) return;
    const others = [...seen].filter((c) => c !== last && !c.hidden);
    if (!reduced.matches && !document.hidden && !block.matches(':hover') && others.length) {
      const cell = others[Math.floor(Math.random() * others.length)];
      last = cell;
      cell.classList.add('is-live');
      timer = window.setTimeout(() => {
        cell.classList.remove('is-live');
        timer = window.setTimeout(step, NEXT);
      }, PLAY);
    } else timer = window.setTimeout(step, PLAY);
  };
  for (const c of cells) io.observe(c);
}
