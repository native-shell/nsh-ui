// The deck of theme cards in the browser. The card of the page's preset is in
// front, the others fan out on either side of it. Another preset's card is
// drawn out of the fan and laid in front in one move, however far back it was:
// the card in front steps aside to one side, taking those between the two with
// it, hidden under it, and the next one to the other. Halfway the two stand
// side by side, and there the one picked goes on top; the cards behind change
// their order once it covers them. So no card jumps over another in view.
//
// The live card (the demo, or its poster) lies over the one in front, the same
// card drawn by the library. It leaves with it as the deck moves, and comes
// back over the next one once that has arrived, by then in the same theme.

/** How fast a card is laid in front: a critically damped spring's, per second. */
const SPEED = 7.5;
/** Where the card picked covers those behind it, of the way. */
const COVERED = 0.9;
/** Where it counts as arrived, of the way. */
const REST = 0.008;
/** How far from the front the live card has faded out, in places: before it is seen to turn into the next theme. */
const GONE = 0.06;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** A value on its way: where it is, and how fast it moves. */
interface Moving {
  at: number;
  speed: number;
}

interface Card {
  el: HTMLButtonElement;
  /** Its place, 0 in front, and the one it goes to. */
  place: Moving;
  to: number;
  /** What it steps aside: in half cards, and in places, which it leaves out of the way there. */
  aside: Moving;
  lean: Moving;
  /** How far it does in the middle of this move. */
  asideBy: number;
  leanBy: number;
}

let deck: HTMLElement | null = null;
let live: HTMLElement | null = null;
/** The cards in the deck's order, round, and the one in front: as they lie, the move that runs only from its middle on. */
let cards: Card[] = [];
let front: Card;
/** The order the move that runs makes, until its middle. */
let next: Card[] | null = null;
let picked: Card;
/** The cards that step aside together in it: the one that was in front, then those it takes with it. */
let aside: Card[] = [];
/** The other cards: those on that side first, which were in sight, then those that come into sight on the other. */
let behind: Card[] = [];
/** Whether these still lie so, and not yet by their places. */
let unsorted = false;
/** The move that runs, 0 to 1. */
const way: Moving = { at: 1, speed: 0 };
/** The card the live one leaves with, until it is gone. */
let leaving: Card | null = null;
let frame = 0;
let last = 0;
/** Whether the deck is on screen. */
let seen = false;

/** `offset` places the short way round. */
const around = (offset: number) => offset - cards.length * Math.round(offset / cards.length);

/** Out of the way and back over a move, 1 in its middle, and how fast that changes. */
const bump = (k: number) => Math.sin(Math.PI * k) ** 2;
const bumpSpeed = (k: number) => Math.PI * Math.sin(2 * Math.PI * k);

function spring(m: Moving, to: number, time: number) {
  m.speed += (SPEED * SPEED * (to - m.at) - 2 * SPEED * m.speed) * time;
  m.at += m.speed * time;
}

function put(el: HTMLElement, card: Card) {
  const b = bump(way.at);
  el.style.setProperty('--o', card.place.at.toFixed(4));
  el.style.setProperty('--x', (card.place.at + card.lean.at + card.leanBy * b).toFixed(4));
  el.style.setProperty('--out', (card.aside.at + card.asideBy * b).toFixed(4));
  // Under another card its name would run into that one's.
  el.style.setProperty('--name', aside.indexOf(card) > 0 ? (1 - b).toFixed(4) : '1');
}

function draw() {
  for (const card of cards) put(card.el, card);
  if (!live) return;
  put(live, leaving ?? picked);
  live.style.zIndex = String(Number((leaving ?? picked).el.style.zIndex) + 1);
  live.style.opacity = frame === 0 ? '' : leaving ? String(Math.max(0, 1 - Math.abs(leaving.place.at) / GONE)) : '0';
}

/** Lays the cards on one another, the first on top. */
const stack = (list: Card[]) => list.forEach((card, i) => (card.el.style.zIndex = String(100 - 5 * i)));
const level = (card: Card) => Number(card.el.style.zIndex);

/** The middle of the move: the card picked goes on top, then those that stepped aside. */
function turnOver() {
  if (next) cards = next;
  next = null;
  front = picked;
  stack([picked, ...aside, ...behind]);
  unsorted = true;
}

/** The nearer to the front, the higher. */
function sortBehind() {
  stack([...cards].sort((a, b) => Math.abs(a.to) - Math.abs(b.to) || level(b) - level(a)));
  unsorted = false;
}

/** The move is done, and the live card is back. */
function rest() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (next) turnOver();
  sortBehind();
  way.at = 1;
  way.speed = 0;
  for (const card of cards) {
    card.to = around(card.to);
    card.place = { at: card.to, speed: 0 };
    card.aside = { at: 0, speed: 0 };
    card.lean = { at: 0, speed: 0 };
    card.asideBy = card.leanBy = 0;
  }
  leaving = null;
  deck?.removeAttribute('data-turning');
  draw();
}

function step(now: number) {
  // A page that stood still for a while goes on from where it was. Small steps keep the springs steady.
  const time = Math.min(0.05, (now - last) / 1000);
  last = now;
  const steps = Math.max(1, Math.ceil(time * 240));
  for (let i = 0; i < steps; i++) {
    spring(way, 1, time / steps);
    for (const card of cards) {
      spring(card.place, card.to, time / steps);
      spring(card.aside, 0, time / steps);
      spring(card.lean, 0, time / steps);
    }
  }
  if (next && way.at >= 0.5) turnOver();
  if (!next && unsorted && way.at >= COVERED) sortBehind();
  if (1 - way.at < REST && cards.every((c) => Math.abs(c.place.at - c.to) < 3 * REST)) return rest();
  if (leaving && Math.abs(leaving.place.at) > GONE) leaving = null;
  frame = requestAnimationFrame(step);
  draw();
}

/** Lays `preset`'s card in front; at once where nobody would see it move. */
export function placeDeck(preset: string) {
  const card = cards.find((c) => c.el.dataset.deckCard === preset);
  if (!card || card === picked) return;
  // What a move that runs has pushed aside so far goes back on its own, at the speed it had.
  for (const c of cards) {
    const [b, speed] = [bump(way.at), bumpSpeed(way.at) * way.speed];
    c.aside = { at: c.aside.at + c.asideBy * b, speed: c.aside.speed + c.asideBy * speed };
    c.lean = { at: c.lean.at + c.leanBy * b, speed: c.lean.speed + c.leanBy * speed };
    c.asideBy = c.leanBy = 0;
  }
  way.at = way.speed = 0;
  picked = card;

  const at = cards.indexOf(front);
  const far = around(cards.indexOf(card) - at);
  const side = Math.sign(far);
  // The card in front goes in beside the one picked, and those between them behind it, the nearest first.
  const from = (c: Card) => around(cards.indexOf(c) - at) * side;
  const between = cards.filter((c) => from(c) > 0 && from(c) < Math.abs(far)).sort((a, b) => from(a) - from(b));
  aside = card === front ? [] : [front, ...between];
  const order = cards.filter((c) => !aside.includes(c));
  order.splice(order.indexOf(card) + (side > 0 ? 0 : 1), 0, ...(side > 0 ? [...aside].reverse() : aside));
  for (const c of cards) {
    const to = around(order.indexOf(c) - order.indexOf(card));
    if (c === card) {
      // Half a card from the middle, whatever its own way there: beside the other.
      c.to = 0;
      c.asideBy = side;
      c.leanBy = -far / 2;
    } else if (aside.includes(c)) {
      c.to = to;
      c.asideBy = -side;
      c.leanBy = side / 2;
    } else {
      // Out of sight it may change sides; in sight it goes the way the deck does.
      if (Math.abs(c.place.at) > 2.9) c.place = { at: to + far, speed: 0 };
      c.to = to + cards.length * Math.round((c.place.at - far - to) / cards.length);
    }
  }
  next = order;
  behind = cards
    .filter((c) => c !== card && !aside.includes(c))
    .sort((a, b) => Number(a.to * side > 0) - Number(b.to * side > 0) || Math.abs(a.to) - Math.abs(b.to));
  // The one in front is the live card's to show, and those further than two away are out of sight.
  for (const c of cards) c.el.inert = c === card || Math.abs(around(c.to)) > 2;

  if (reduced.matches || !seen || document.hidden) return rest();
  if (frame !== 0) return;
  leaving = front;
  // Under those that step aside, the one picked is the first they uncover.
  stack([...aside, card, ...behind]);
  last = performance.now();
  frame = requestAnimationFrame(step);
  deck?.setAttribute('data-turning', '');
}

export function startDeck(preset: string, pick: (preset: string) => void) {
  deck = document.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return;
  live = deck.querySelector<HTMLElement>('.demo');
  const still = () => ({ at: 0, speed: 0 });
  cards = [...deck.querySelectorAll<HTMLButtonElement>('[data-deck-card]')].map((el) => ({
    el, place: still(), to: 0, aside: still(), lean: still(), asideBy: 0, leanBy: 0,
  }));
  const at = Math.max(0, cards.findIndex((c) => c.el.dataset.deckCard === preset));
  front = picked = cards[at];
  cards.forEach((card, i) => {
    card.to = around(i - at);
    card.el.inert = i === at || Math.abs(card.to) > 2;
    card.el.addEventListener('click', () => pick(card.el.dataset.deckCard!));
  });
  new IntersectionObserver((entries) => (seen = entries[entries.length - 1].isIntersecting)).observe(deck);
  rest();
}
