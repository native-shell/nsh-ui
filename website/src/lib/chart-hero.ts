// The Charts page's opening, alive (`ChartHero.astro` builds it, `chart-drawing.ts` draws it):
//
// - the code is the control: a press on a part's line comments it out and its layer leaves, and the mark's name opens
//   a list of the others, each shown as it is pointed at;
// - a layer can be pulled off by hand: it resists, comes free past `FREE`, and is back in the chart when brought home;
// - pointing at the data puts the chart together, to read it;
// - it assembles once, the first time it is in view.

import {
  KINDS, type Kind, MARKS, PARTS, type PartId, REST, SERIES, type Scale, TOTAL, WEEKS, chartFile, count, layers, scaleOf, tooltip,
  tooltipAt, weekAt, weekLight, weekName, weekPlaces, weekWords,
} from './chart-drawing';

/** How long the tooltip, its line and its dots take from week to week, in ms: the component's own. */
const GLIDE = 150;
/** CSS's `ease-out`, `cubic-bezier(0, 0, .58, 1)`, as the component's. */
function easeOut(t: number): number {
  let [low, high] = [0, 1];
  for (let i = 0; i < 16; i++) {
    const s = (low + high) / 2;
    if (3 * (1 - s) * s * s * 0.58 + s * s * s < t) low = s;
    else high = s;
  }
  return 3 * (1 - low) * low * low + low * low * low;
}

/** How far right of the last layer's edge the data starts: past the strips the layers are taken by. */
const SIDE_STRIP = 20;
/** How far a layer is pulled before it comes free. */
const FREE = 90;
/** The opening: when the first layer arrives, how long after it each of the others, and when it is over, in ms. */
const FIRST = 350;
const EACH = 390;
const OVER = 2500;

type Point = [number, number];
interface Pull {
  id: PartId;
  x: number;
  y: number;
  moved: boolean;
  width: number;
  height: number;
  /** From the layer's own plane (0 to 1 across it) to the screen, and back. */
  to(u: number, v: number): Point;
  from(x: number, y: number): Point;
  at: Point;
  /** The layer's outline with its name, in its plane. */
  outline: Point[];
  /** The page's words it may pass over. */
  words: DOMRect[];
}

/** `onOpen`: called once the opening is over, or has had its time. */
export function startChartHero(onOpen: () => void) {
  const root = document.querySelector<HTMLElement>('[data-chart-hero]');
  if (!root) return;
  const one = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const show = one('[data-show]');
  const plot = one('[data-plot]');
  const code = one('[data-code]');
  const tip = one('.hero-tooltip');
  const value = one('[data-value]');
  const when = one('[data-when]');
  const name = one<HTMLButtonElement>('.chart-name');
  const menu = one('.chart-names');
  const items = [...menu.querySelectorAll<HTMLButtonElement>('button')];
  const parts = new Map(
    PARTS.map(({ id }) => [id, { line: one(`[data-part=${id}]`), layer: one(`[data-layer=${id}]`), grip: one(`[data-grip=${id}]`), strip: one(`[data-grip=${id}] .hero-grip__strip`) }]),
  );
  const part = (id: PartId) => parts.get(id)!;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let kind: Kind = 'area';
  const off = new Set<PartId>();
  let scale: Scale;
  let week = -1;
  let pull: Pull | null = null;
  /** Where the pointer was when something moved under it: until it moves on, that is not pointing. */
  let quiet: Point | null = null;
  const resting = (e: PointerEvent) => !!quiet && Math.hypot(e.clientX - quiet[0], e.clientY - quiet[1]) < 8;

  // -------------------------------------------------------------- the drawing

  function draw(enter = false) {
    if (!plot.clientWidth) return;
    scale = scaleOf(kind, plot.clientWidth, plot.clientHeight);
    const drawn = layers(kind, scale);
    const at = week < 0 ? REST : week;
    paint('grid', drawn.grid);
    paint('axis', drawn.axis);
    paint('mark', drawn.mark + weekLight(scale, at));
    placed = null;
    if (enter && !still) {
      plot.classList.remove('is-entering');
      void plot.offsetWidth;
      plot.classList.add('is-entering');
      setTimeout(() => plot.classList.remove('is-entering'), 1500);
    }
    readWeek(week);
  }
  function paint(id: PartId, content: string) {
    const svg = part(id).layer.querySelector('svg')!;
    svg.setAttribute('viewBox', `0 0 ${scale.width} ${scale.height}`);
    svg.innerHTML = content;
  }

  /** The place among the weeks the light is at, its line and its dot, and the tooltip's corner. */
  type Placed = [at: number, x: number, y: number];
  let placed: Placed | null = null;
  let target: Placed | null = null;
  let frame = 0;
  /** Takes them to `to` as the component does, all by one value so that they never part: from wherever they are, at once if they are nowhere yet. */
  function glide(to: Placed) {
    if (placed && target && to.every((v, k) => v === target![k])) return;
    target = to;
    cancelAnimationFrame(frame);
    const from = placed;
    if (!from || still) return place(to);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / GLIDE));
      const done = easeOut(t);
      place(t < 1 ? (from.map((v, k) => v + (to[k] - v) * done) as Placed) : to);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  function place(to: Placed) {
    placed = to;
    const { line, dots } = weekPlaces(scale, to[0]);
    const top = Math.min(...dots);
    plot.querySelector('.hero-week')?.setAttribute('transform', `translate(${line})`);
    plot.querySelectorAll('.hero-week circle').forEach((dot) => dot.setAttribute('cy', `${top}`));
    plot.querySelector('[data-stem]')?.setAttribute('y1', `${top}`);
    plot.querySelectorAll<SVGElement>('[data-light]').forEach((light) => light.setAttribute('gradientTransform', `translate(${line},${light.dataset.light === 'xy' ? top : 0})`));
    tip.style.transform = `translate(${to[1]}px,${to[2]}px)`;
  }

  /** The tooltip at week `i`, and its number over the chart; at rest (-1) on `REST`, under the year's total. */
  function readWeek(i: number) {
    week = i;
    const at = i < 0 ? REST : i;
    plot.classList.toggle('is-unread', off.has('mark'));
    tip.innerHTML = tooltip(at);
    glide([at, ...tooltipAt(scale, at, tip.offsetWidth, tip.offsetHeight)]);
    plot.querySelectorAll<HTMLElement>('.hero-bar').forEach((bar) => bar.classList.toggle('is-lit', +bar.dataset.week! === at));
    value.textContent = count(i < 0 ? TOTAL : SERIES[0].values[i]);
    when.textContent = i < 0 ? 'Visitors this year' : `Visitors, week of ${weekName(i)}`;
    plot.setAttribute('aria-valuenow', String(at + 1));
    plot.setAttribute('aria-valuetext', weekWords(at));
  }
  const readAt = (e: PointerEvent) => readWeek(weekAt(scale, e.clientX - plot.getBoundingClientRect().left));

  // -------------------------------------------------------------- its parts

  function sync() {
    for (const p of PARTS) {
      const { line, layer, grip } = part(p.id);
      const out = off.has(p.id);
      line.classList.toggle('is-off', out);
      layer.classList.toggle('is-gone', out);
      grip.classList.toggle('is-off', out);
      layer.dataset.name = p.name(kind);
      const press = line.querySelector('.chart-part__press')!;
      press.setAttribute('aria-pressed', String(!out));
      press.setAttribute('aria-label', `${p.name(kind)} in the chart`);
    }
    name.disabled = off.has('mark');
    name.firstElementChild!.textContent = MARKS[kind];
    name.setAttribute('aria-label', `Mark: ${MARKS[kind]}`);
    name.style.setProperty('--chars', String(MARKS[kind].length));
    items.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.kind === kind)));
  }
  function setPart(id: PartId, on: boolean) {
    if (on) {
      off.delete(id);
      part(id).layer.classList.remove('is-flung');
      shift(id, 0, 0);
    } else off.add(id);
    sync();
    readWeek(-1);
  }
  function setKind(next: Kind, enter = false) {
    if (next === kind) return;
    kind = next;
    sync();
    draw(enter);
  }
  const shift = (id: PartId, x: number, y: number) => {
    part(id).layer.style.setProperty('--dx', `${x.toFixed(1)}px`);
    part(id).layer.style.setProperty('--dy', `${y.toFixed(1)}px`);
  };
  const setApart = (apart: boolean) => plot.classList.toggle('is-apart', apart);

  /** Points at part `id`: its layer lifts (a faint one when it is out), and its line shows what a press does. */
  function lift(id: PartId, preview: boolean) {
    drop();
    show.dataset.focus = id;
    const { layer, line } = part(id);
    layer.classList.add('is-up');
    layer.classList.toggle('is-peeking', off.has(id));
    line.classList.toggle('is-preview', preview);
    setApart(true);
  }
  function drop() {
    delete show.dataset.focus;
    for (const { layer, line } of parts.values()) {
      layer.classList.remove('is-up', 'is-peeking');
      line.classList.remove('is-preview', 'is-pointed');
    }
  }

  // -------------------------------------------------------------- the code

  let menuWas: Kind = kind;
  /** When a press elsewhere closed the list: the same press on its name does not open it again. */
  let closedAt = -1e3;
  /** The press that closed the menu does nothing else. */
  let closing = false;
  const isOpen = () => menu.classList.contains('is-open');
  function openMenu(open: boolean) {
    if (open === isOpen()) return;
    menu.style.setProperty('--i', String(KINDS.indexOf(kind)));
    menu.classList.toggle('is-open', open);
    name.setAttribute('aria-expanded', String(open));
    if (open) {
      menuWas = kind;
      lift('mark', false);
      items[KINDS.indexOf(kind)].focus({ preventScroll: true });
    } else {
      closedAt = performance.now();
      drop();
    }
  }

  let pointed: Element | null = null;
  for (const { id } of PARTS) {
    for (const button of part(id).line.querySelectorAll<HTMLButtonElement>('.chart-part__press, .chart-name')) {
      const preview = button !== name;
      const over = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || isOpen() || pointed === button || resting(e)) return;
        quiet = null;
        pointed = button;
        lift(id, preview);
      };
      button.addEventListener('pointerenter', over);
      button.addEventListener('pointermove', over);
      button.addEventListener('pointerleave', () => {
        pointed = null;
        if (!isOpen()) drop();
      });
      button.addEventListener('focus', () => button.matches(':focus-visible') && lift(id, preview));
      button.addEventListener('blur', () => isOpen() || drop());
      button.addEventListener('keydown', (e) => e.key === 'Escape' && drop());
      button.addEventListener('click', (e) => {
        if (e.detail && (closing || performance.now() - closedAt < 350)) return;
        if (!preview) {
          // The list opens under the pointer, which has not pointed at anything in it yet.
          if (e.detail) quiet = [e.clientX, e.clientY];
          return openMenu(true);
        }
        drop();
        setPart(id, off.has(id));
      });
    }
  }
  for (const item of items) {
    const its = item.dataset.kind as Kind;
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !isOpen() || resting(e)) return;
      quiet = null;
      if (document.activeElement === item && kind === its) return;
      setKind(its);
      item.focus({ preventScroll: true });
    };
    item.addEventListener('pointerenter', over);
    item.addEventListener('pointermove', over);
    item.addEventListener('click', (e) => {
      setKind(its, true);
      openMenu(false);
      if (e.detail) quiet = [e.clientX, e.clientY];
      name.focus({ preventScroll: true });
    });
  }
  menu.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || !isOpen()) return;
    setKind(menuWas);
    items[KINDS.indexOf(menuWas)].focus({ preventScroll: true });
  });
  menu.addEventListener('keydown', (e) => {
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: at + 1, ArrowUp: at + 2, Home: 0, End: 2 }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      setKind(KINDS[to % 3]);
      items[to % 3].focus();
    }
    if (e.key === 'Escape') {
      setKind(menuWas);
      openMenu(false);
      closedAt = -1e3;
      name.focus();
    }
  });
  menu.addEventListener('focusout', (e) => {
    if (!menu.contains(e.relatedTarget as Node | null) && document.hasFocus()) openMenu(false);
  });
  document.addEventListener(
    'pointerdown',
    (e) => {
      closing = isOpen() && !menu.contains(e.target as Node);
      if (closing) {
        setKind(menuWas);
        openMenu(false);
      }
    },
    true,
  );

  const copy = one<HTMLButtonElement>('[data-copy-chart]');
  let copied: number | undefined;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(chartFile(kind, (id) => !off.has(id)));
    } catch {
      return;
    }
    copy.textContent = 'Copied';
    clearTimeout(copied);
    copied = window.setTimeout(() => (copy.textContent = 'Copy'), 1600);
  });

  // -------------------------------------------------------------- the opening

  let steps: number[] | null = still ? null : [];
  const waiting = (f: (list: DOMTokenList, i: number) => void) =>
    PARTS.forEach(({ id }, i) => [part(id).line, part(id).layer].forEach((el) => f(el.classList, i)));
  function finish() {
    if (!steps) return;
    steps.forEach(clearTimeout);
    steps = null;
    waiting((c) => c.remove('is-waiting', 'is-arriving'));
    onOpen();
  }
  // Also where the page opens further down, past it.
  setTimeout(onOpen, still ? 0 : OVER);
  if (steps) {
    waiting((c) => c.add('is-waiting'));
    new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!steps) return;
        steps = PARTS.map(({ id }, n) =>
          window.setTimeout(() => {
            waiting((c, i) => {
              c.toggle('is-arriving', i === n);
              if (i === n) c.remove('is-waiting');
            });
            if (id === 'mark') draw(true);
          }, FIRST + n * EACH),
        );
        steps.push(window.setTimeout(finish, OVER));
      },
      { threshold: 0.35 },
    ).observe(plot);
  }
  document.documentElement.classList.remove('chart-waits');
  addEventListener(
    'keydown',
    (e) => {
      if (steps?.length) finish();
      if (e.key === 'Escape') letGo(true);
    },
    true,
  );
  root.addEventListener('wheel', finish, { passive: true });
  code.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && finish());
  code.addEventListener('pointerdown', finish);

  // -------------------------------------------------------------- pulling a layer

  function grab(e: PointerEvent, id: PartId) {
    if (e.button || pull || e.pointerType !== 'mouse') return;
    lift(id, false);
    const { grip } = part(id);
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = [...grip.querySelectorAll('i')].map((i): Point => {
      const r = i.getBoundingClientRect();
      return [r.x, r.y];
    });
    // The sheet stands turned away: this is the projection from its own plane to the screen, by its four corners, so
    // that it stays under the pointer however it is pulled.
    const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
    const q = (x1 - x2) * (y3 - y2) - (x3 - x2) * (y1 - y2);
    const g = (sx * (y3 - y2) - (x3 - x2) * sy) / q;
    const h = ((x1 - x2) * sy - sx * (y1 - y2)) / q;
    const [a, b, c, d] = [x1 - x0 + g * x1, x3 - x0 + h * x3, y1 - y0 + g * y1, y3 - y0 + h * y3];
    const from = (x: number, y: number): Point => {
      const [i, j, k, l] = [a - g * x, b - h * x, c - g * y, d - h * y];
      const t = i * l - j * k;
      return [((x - x0) * l - j * (y - y0)) / t, (i * (y - y0) - (x - x0) * k) / t];
    };
    const to = (u: number, v: number): Point => {
      const z = g * u + h * v + 1;
      return [(a * u + b * v + x0) / z, (c * u + d * v + y0) / z];
    };
    const [width, height] = [grip.offsetWidth, grip.offsetHeight];
    const legend = id === 'legend';
    const [top, bottom] = [legend ? -31 / height : -72 / height, legend ? 1 + 12 / height : 1];
    pull = {
      id, x: e.clientX, y: e.clientY, moved: false, width, height, to, from, at: from(e.clientX, e.clientY),
      outline: [[0, top], [1, top], [1, bottom], [0, bottom]],
      words: [one('h1'), one('.chart-hero__words p'), one('.chart-hero__value'), code].map((el) => el.getBoundingClientRect()),
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function tug(e: PointerEvent) {
    if (!pull) return;
    const { id, width, height } = pull;
    const { layer, line } = part(id);
    const [x, y] = [e.clientX - pull.x, e.clientY - pull.y];
    const far = Math.hypot(x, y);
    if (!pull.moved) {
      if (far < 5) return;
      pull.moved = true;
      layer.classList.add('is-held');
      document.documentElement.classList.add('is-pulling');
    }
    const free = far > (off.has(id) ? FREE - 25 : FREE);
    if (free !== off.has(id)) setPart(id, !free);
    line.classList.toggle('is-preview', !free);
    const follow = free ? 1 : 0.5 - (0.2 * far) / FREE;
    const [u, v] = pull.from(pull.x + x * follow, pull.y + y * follow);
    const [du, dv] = [u - pull.at[0], v - pull.at[1]];
    shift(id, du * width, dv * height);
    const quad = pull.outline.map(([p, q]) => pull!.to(p + du, q + dv));
    layer.classList.toggle('is-low', pull.words.some((r) => overlaps(quad, r)));
  }

  function letGo(back = false) {
    if (!pull) return;
    const { id, moved } = pull;
    const { layer } = part(id);
    pull = null;
    document.documentElement.classList.remove('is-pulling');
    if (moved) {
      if (back && off.has(id)) setPart(id, true);
      else if (off.has(id)) {
        // It fades where it was let go, then waits out of the way.
        layer.classList.add('is-flung');
        setTimeout(() => {
          if (!off.has(id) || pull?.id === id) return;
          layer.classList.remove('is-flung');
          shift(id, 0, 0);
        }, 320);
      } else shift(id, 0, 0);
      layer.classList.remove('is-held', 'is-low');
    }
    drop();
  }

  for (const { id } of PARTS) {
    const { strip, line } = part(id);
    const over = (e: PointerEvent) => {
      if (pull) return tug(e);
      if (e.pointerType !== 'mouse' || isOpen() || show.dataset.focus === id || resting(e)) return;
      quiet = null;
      lift(id, false);
      line.classList.add('is-pointed');
    };
    strip.addEventListener('pointerenter', over);
    strip.addEventListener('pointermove', over);
    strip.addEventListener('pointerleave', () => isOpen() || pull || drop());
    // No text selection starts from it.
    strip.addEventListener('mousedown', (e) => e.preventDefault());
    strip.addEventListener('pointerdown', (e) => grab(e, id));
    strip.addEventListener('pointerup', (e) => {
      if (pull?.moved) quiet = [e.clientX, e.clientY];
      letGo();
    });
    strip.addEventListener('pointercancel', () => letGo(true));
    strip.addEventListener('lostpointercapture', () => letGo());
  }

  // -------------------------------------------------------------- reading it

  // Right of the layers' edges is the data, and pointing there reads it.
  let assembling: number | undefined;
  const read = (e: PointerEvent) => {
    clearTimeout(assembling);
    if (!plot.classList.contains('is-apart')) return readAt(e);
    if (e.pointerType !== 'mouse' || pull || e.target !== plot || resting(e)) return;
    if (e.clientX < part('grid').grip.querySelector('i')!.getBoundingClientRect().x + SIDE_STRIP) return;
    quiet = null;
    const go = () => {
      setApart(false);
      readAt(e);
    };
    if (e.type === 'pointerdown') go();
    else assembling = window.setTimeout(go, 90);
  };
  plot.addEventListener('pointerenter', (e) => {
    finish();
    if (e.pointerType !== 'mouse') setApart(false);
  });
  plot.addEventListener('pointermove', read);
  plot.addEventListener('pointerdown', read);
  plot.addEventListener('pointerleave', (e) => {
    clearTimeout(assembling);
    readWeek(-1);
    if (e.pointerType === 'mouse' && !pull) setApart(true);
  });
  plot.addEventListener('focus', () => plot.matches(':focus-visible') && setApart(false));
  plot.addEventListener('blur', () => {
    readWeek(-1);
    setApart(true);
  });
  plot.addEventListener('keydown', (e) => {
    const last = WEEKS - 1;
    const at = week < 0 ? REST : week;
    const to = {
      ArrowLeft: Math.max(0, at - 1),
      ArrowRight: Math.min(last, at + 1),
      Home: 0,
      End: last,
    }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      setApart(false);
      readWeek(to);
    }
    if (e.key === 'Escape') readWeek(-1);
  });
  document.addEventListener('pointerdown', (e) => {
    if (!plot.contains(e.target as Node)) setApart(true);
  });
  // The chart turns a little with the pointer, wherever it is on the page: never so far that a name meets a layer.
  if (!still)
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || pull || (e.target as Element).classList?.contains('hero-grip__strip')) return;
      plot.style.setProperty('--turn', ((e.clientX / innerWidth - 0.5) * 8).toFixed(2));
      plot.style.setProperty('--nod', ((0.5 - e.clientY / innerHeight) * 4).toFixed(2));
    });

  sync();
  // The first call draws it.
  new ResizeObserver(() => draw()).observe(plot);
  document.fonts.ready.then(() => {
    const { layer, grip } = part('legend');
    grip.style.width = `${layer.offsetWidth}px`;
    grip.style.height = `${layer.offsetHeight}px`;
    draw();
  });
}

/** Whether `quad` and `rect` cover some of the same ground: a corner of one in the other, or a point of a net over the rect. */
function overlaps(quad: Point[], rect: DOMRect): boolean {
  if (quad.some(([x, y]) => x > rect.left && x < rect.right && y > rect.top && y < rect.bottom)) return true;
  const inside = (x: number, y: number) =>
    quad.every(([a, b], i) => {
      const [c, d] = quad[(i + 1) % 4];
      return (c - a) * (y - b) - (d - b) * (x - a) >= 0;
    });
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) if (inside(rect.left + (rect.width * i) / 8, rect.top + (rect.height * j) / 4)) return true;
  return false;
}
