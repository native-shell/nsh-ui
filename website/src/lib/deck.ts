// The deck of theme cards in the browser. It is a wheel: the card of the page's
// preset is in front, the others on either side of it, and another preset
// turns the wheel until its card is there. A card passes the one in front of
// it only where the two have parted, so none jumps over another.
//
// The live card (the demo, or its poster) lies over the one in front, the same
// card drawn by the library. It leaves with it as the wheel starts, and comes
// back over the next one once that has arrived, by then in the same theme.

/** How fast the wheel turns, a critically damped spring's, per second: further goes slower, by the cube root of the places. */
const SPEED = 7.5;
/** Where it counts as arrived, in places. */
const REST = 0.008;
/** How far from the front the live card has faded out on its way, in places. */
const GONE = 0.25;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let deck: HTMLElement | null = null;
/** The wheel's cards, in the presets' order. */
let cards: HTMLButtonElement[] = [];
let live: HTMLElement | null = null;
/** The card in front, in places from the first one (between two while the wheel turns), and the one it turns to. */
let at = 0;
let to = 0;
let speed = 0;
/** How fast this turn goes. */
let rate = SPEED;
/** The place the live card leaves from, until it is gone. */
let left: number | null = null;
let frame = 0;
let last = 0;
/** Whether the deck is on screen. */
let seen = false;

/** `offset` places the short way round. */
const around = (offset: number) => offset - cards.length * Math.round(offset / cards.length);

/** Puts a card, or the live one, `o` places from the front. */
function put(el: HTMLElement, o: number, level: number) {
  const d = Math.abs(o);
  // Halfway to the next place the two cards that change places stand side by side: there the nearer one goes on top.
  const out = d < 1 ? Math.sign(o) * Math.sin(Math.PI * d) ** 2 : 0;
  el.style.setProperty('--o', o.toFixed(4));
  el.style.setProperty('--out', out.toFixed(4));
  el.style.zIndex = String(level - Math.round(d * 20));
}

function draw() {
  cards.forEach((card, i) => put(card, around(i - at), 100));
  if (!live) return;
  const away = left === null ? 0 : left - at;
  put(live, away, 101);
  live.style.opacity = frame === 0 ? '' : left === null ? '0' : String(1 - Math.min(1, Math.abs(away) / GONE));
}

/** The wheel stands at `to`, and the live card is back. */
function rest() {
  cancelAnimationFrame(frame);
  frame = 0;
  at = to = (to + cards.length) % cards.length;
  speed = 0;
  left = null;
  deck?.removeAttribute('data-turning');
  draw();
}

function step(now: number) {
  // A page that stood still for a while goes on from where it was. Small steps keep the spring steady.
  const time = Math.min(0.05, (now - last) / 1000);
  last = now;
  const steps = Math.max(1, Math.ceil(time * 240));
  for (let i = 0; i < steps; i++) {
    speed += (rate * rate * (to - at) - 2 * rate * speed) * (time / steps);
    at += speed * (time / steps);
  }
  if (Math.abs(to - at) < REST && Math.abs(speed) < 0.2) return rest();
  if (left !== null && Math.abs(left - at) > GONE) left = null;
  frame = requestAnimationFrame(step);
  draw();
}

/** Turns the wheel to `preset`'s card; at once where nobody would see it turn. */
export function placeDeck(preset: string) {
  const i = cards.findIndex((c) => c.dataset.deckCard === preset);
  if (i < 0) return;
  // The one in front is the live card's to show, and those further than two away are out of sight.
  cards.forEach((card, j) => {
    const place = Math.abs(around(j - i));
    card.inert = place === 0 || place > 2;
  });
  if (around(i - to) === 0) return;
  to = at + around(i - at);
  rate = SPEED / Math.cbrt(Math.max(1, Math.abs(to - at)));
  if (reduced.matches || !seen || document.hidden) return rest();
  if (frame !== 0) return;
  left = at;
  last = performance.now();
  frame = requestAnimationFrame(step);
  deck?.setAttribute('data-turning', '');
}

export function startDeck(preset: string, pick: (preset: string) => void) {
  deck = document.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return;
  cards = [...deck.querySelectorAll<HTMLButtonElement>('[data-deck-card]')];
  live = deck.querySelector<HTMLElement>('.demo');
  for (const card of cards) card.addEventListener('click', () => pick(card.dataset.deckCard!));
  new IntersectionObserver((entries) => (seen = entries[entries.length - 1].isIntersecting)).observe(deck);
  placeDeck(preset);
  draw();
}
