// The deck of theme cards in the browser: which one is in front follows the
// page's preset, the others take their places on either side of it.

const cards = () => [...document.querySelectorAll<HTMLButtonElement>('[data-deck-card]')];

/** Puts `preset`'s card in front (`--o` 0, under the live one) and the others around it, the nearest first. */
export function placeDeck(preset: string) {
  const list = cards();
  const at = Math.max(0, list.findIndex((c) => c.dataset.deckCard === preset));
  list.forEach((card, i) => {
    const turn = (i - at + list.length) % list.length;
    const place = turn > list.length / 2 ? turn - list.length : turn;
    card.style.setProperty('--o', String(place));
    // The one in front is the live demo's to show, and those further than two away are out of sight.
    card.inert = place === 0 || Math.abs(place) > 2;
  });
}

export function startDeck(pick: (preset: string) => void) {
  for (const card of cards()) card.addEventListener('click', () => pick(card.dataset.deckCard!));
}
