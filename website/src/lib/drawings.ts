// The components as the home page's wall draws them (`Wall.astro`): one small
// drawing each, HTML over the library's tokens (`--ui-*`), so all of them wear
// the page's theme. They are pictures: each is hidden from assistive
// technologies, in a link that has the component's name. What a drawing does
// under the pointer is in `wall.css`, from `--on` (0, or 1 while it plays).

import { viewers } from '../../../gallery/ui/hero-data';

const paths = {
  alignLeft: '<path d="M4 6h16M4 12h10M4 18h13"/>',
  alignCenter: '<path d="M4 6h16M7 12h10M5.5 18h13"/>',
  alignRight: '<path d="M4 6h16M10 12h10M7 18h13"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
  bell: '<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20h4"/>',
  bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z"/>',
  calendar: '<path d="M8 2v3M16 2v3M3 9h18"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevrons: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
  circleCheck: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  minus: '<path d="M5 12h14"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const i = (name: keyof typeof paths, size = 14, cls = '') =>
  `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;

/** The card's picture: hills under a sun. */
const landscape = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 44"><rect width="118" height="44" fill="#99f6e4"/><circle cx="86" cy="15" r="7" fill="#fef9c3"/><path d="M0 34 30 15l26 19 20-12 42 20v2H0z" fill="#2dd4bf"/><path d="M0 40c24-12 46-10 66-3s36 4 52-3v10H0z" fill="#0f766e"/></svg>')}`;

const button = (text: string, cls = '') => `<span class="ui-button ${cls}">${text}</span>`;
const input = (html: string, cls = '') => `<span class="ui-input d-field ${cls}">${html}</span>`;
const row = (html: string, cls = '') => `<span class="d-row ${cls}">${html}</span>`;
const face = (n: number, size = 28) => `<img src="${viewers[n].photo}" width="${size}" height="${size}" alt="" loading="lazy" />`;
const menu = (rows: string[]) => `<span class="d-pop d-menu"><i class="d-menu__at"></i>${rows.join('')}</span>`;
const lines = (...widths: number[]) => widths.map((w) => `<i class="d-line" style="width:${w}%"></i>`).join('');

/** December 2026, from the Sunday before it. */
const days = Array.from({ length: 35 }, (_, n) => {
  const day = n - 1; // the 1st is a Tuesday
  const text = day < 1 ? 30 + day : day > 31 ? day - 31 : day;
  const cls = day < 1 || day > 31 ? 'is-out' : day === 9 ? 'is-start' : day > 9 && day < 12 ? 'is-in' : day === 12 ? 'is-end' : '';
  return `<span class="${cls}">${text}</span>`;
}).join('');

const table = (rows: [string, string, string][], pick = false) =>
  rows
    .map(
      ([a, b, c], n) =>
        `<span class="d-tr${n === 1 ? ' is-at' : ''}">${pick ? `<i class="d-check${n === 1 ? ' is-pick' : n === 2 ? ' is-on' : ''}">${i('check', 10)}</i>` : ''}<span>${a}</span><small class="d-state is-${b.toLowerCase()}">${b}</small><span class="tabular">${c}</span></span>`,
    )
    .join('');

export const drawings: Record<string, string> = {
  // Actions
  breadcrumb: `<span class="d-crumbs"><span>Studio</span>${i('chevronRight', 13)}<span>Projects</span>${i('chevronRight', 13)}<b>Northwind</b></span>`,
  button: button('Continue', 'd-press'),
  'button-group': `<span class="d-group">${button('Merge')}${button(i('chevronDown', 14), 'd-group__more')}</span>`,
  command: `<span class="d-pop d-command"><span class="d-command__search">${i('search', 15)}<span class="d-type">invoice</span><i class="d-caret"></i></span><small>Suggestions</small><span class="d-list"><i class="d-menu__at"></i>${row(`${i('plus')}New invoice<kbd>N</kbd>`)}${row(`${i('search')}Find invoice<kbd>F</kbd>`)}${row(`${i('settings')}Invoice settings<kbd>,</kbd>`)}</span></span>`,
  'context-menu': `${menu([row(`${i('copy')}Copy<kbd>⌘C</kbd>`), row(`${i('pencil')}Rename`), row(`${i('archive')}Archive`), '<hr />', row(`${i('trash')}Delete`, 'is-danger')])}`,
  'dropdown-menu': `<span class="d-stack">${button(`Options ${i('chevronDown', 14)}`, 'ui-button--outline')}${menu([row(`${i('check', 14, 'd-tick')}Grid`), row(`${i('check', 14, 'd-tick')}Snap`), row(`${i('check', 14, 'd-tick')}Rulers`)])}</span>`,
  'filter-chip': `<span class="d-chip"><span>Status:</span><b>Open</b><span class="d-chip__end">${i('chevronDown')}${i('x')}</span></span>`,
  pagination: `<span class="d-pages">${i('chevronLeft')}<i class="d-pages__at"></i><span>1</span><span>2</span><span>3</span><span>4</span><span>…</span><span>12</span>${i('chevronRight')}</span>`,
  'selection-bar': `<span class="d-pop d-bar"><b>3 selected</b><hr />${row(`${i('archive')}Archive`)}${row(`${i('trash')}Delete`)}<hr />${i('x')}</span>`,
  stepper: `<span class="d-steps"><span class="is-done">${i('check', 13)}</span><i></i><span class="d-steps__now"><b>2</b>${i('check', 13)}</span><i class="d-steps__line"></i><span class="d-steps__next">3</span></span>`,
  tabs: `<span class="ui-tabs d-tabs"><i class="d-tabs__at"></i><span>Overview</span><span>Activity</span><span>Members</span></span>`,
  toggle: `<span class="d-toggle">${i('bold', 16)}</span>`,
  'toggle-group': `<span class="d-toggles"><i class="d-toggles__at"></i><span>${i('alignLeft', 15)}</span><span>${i('alignCenter', 15)}</span><span>${i('alignRight', 15)}</span></span>`,
  // Forms
  calendar: `<span class="d-pop d-calendar"><span class="d-calendar__head">${i('chevronLeft')}<span class="d-calendar__picks"><b>Dec ${i('chevronDown', 13)}</b><b>2026 ${i('chevronDown', 13)}</b></span>${i('chevronRight')}</span><span class="d-calendar__days">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<small>${d}</small>`).join('')}${days}</span></span>`,
  checkbox: `<span class="d-checks">${row(`<i class="d-check is-on">${i('check', 11)}</i>Email`)}${row(`<i class="d-check is-pick">${i('check', 11)}</i>Push`)}</span>`,
  combobox: input(`<span>Har<i class="d-caret"></i><span class="d-ghost">bor &amp; Pine</span></span>${i('chevronDown', 14, 'ui-muted')}`, 'ui-input--icon'),
  'date-picker': input(`${i('calendar', 14, 'ui-muted')}<span>Dec 12, 2026</span>`),
  field: `<span class="d-label"><span class="ui-label">Team name</span>${input('Northwind')}<small>Shown to everyone.</small></span>`,
  'file-upload': `<span class="d-drop">${i('upload', 22)}<b>Drop files here</b><small>PNG or PDF, up to 10 MB</small></span>`,
  input: input('<span>ada@northwind.dev</span><i class="d-caret"></i>', 'd-focus'),
  'input-group': input('<span class="d-addon">https://</span><span>nsh.dev</span><i class="d-caret"></i>', 'd-focus'),
  label: `<span class="d-label d-label--only"><span class="ui-label">Email <em>*</em></span><i class="d-line" style="width:100%"></i></span>`,
  'number-input': `<span class="ui-input d-number">${i('minus')}<span class="d-number__view"><span class="tabular"><b>12</b><b>13</b></span></span>${i('plus')}</span>`,
  'radio-group': `<span class="d-checks d-radios"><i class="d-radios__at"></i>${row('<i class="d-radio"></i>Monthly')}${row('<i class="d-radio"></i>Yearly')}</span>`,
  select: input(`<span>London (GMT)</span>${i('chevronDown', 14, 'ui-muted')}`, 'ui-input--icon'),
  slider: `<span class="d-slide"><span class="ui-between"><span class="ui-label">Volume</span><span class="d-slide__value tabular"><b>40</b><b>72</b></span></span><span class="d-track"><i></i><b></b></span></span>`,
  switch: '<span class="d-switch"><i></i></span>',
  textarea: `<span class="ui-input d-area"><span>Thanks, this looks right.</span><span class="d-area__more">Ship it on Friday.</span></span>`,
  'time-field': input('<span class="tabular d-time"><span>09</span>:<span>30</span> <span>AM</span></span>'),
  // Overlays
  'alert-dialog': `<span class="d-pop d-dialog d-dialog--row"><span><b>Delete this file?</b><small>This can't be undone.</small></span><span class="d-actions">${button('Cancel', 'ui-button--outline')}${button('Delete', 'is-danger')}</span></span>`,
  dialog: `<span class="d-under">${lines(46, 88, 72, 80, 58, 84, 66)}</span><span class="d-pop d-dialog"><span><b>Edit profile</b><small>Everyone on the team sees this.</small></span><span class="d-label"><span class="ui-label">Name</span>${input('Ada Moreau')}</span><span class="d-actions">${button('Cancel', 'ui-button--outline')}${button('Save')}</span></span>`,
  'hover-card': `<span class="d-stack d-hover"><u>@${viewers[0].login}</u><span class="d-pop d-person">${face(0)}<span><b>${viewers[0].name}</b><small>Maintainer</small></span></span></span>`,
  popover: `<span class="d-stack d-popover"><span class="d-pop"><small>Opacity</small><span class="d-track d-track--small"><i></i><b></b></span></span>${button('Adjust', 'ui-button--outline')}</span>`,
  sheet: `<span class="d-window"><span class="d-window__page">${lines(50, 90, 74, 82)}</span><span class="d-window__sheet">${lines(70, 100, 84)}</span></span>`,
  toast: `<span class="d-toasts"><i class="d-pop"></i><span class="d-pop d-toast">${i('circleCheck', 16)}<span><b>Invoice sent</b><small>Harbor &amp; Pine, $3,400</small></span><span class="d-toast__undo">Undo</span><i class="d-toast__timer"></i></span></span>`,
  tooltip: `<span class="d-stack d-tip"><span class="d-tip__bubble">Mark as read</span><span class="d-toggle d-tip__of">${i('bell', 16)}</span></span>`,
  // Display
  accordion: `<span class="d-accordion"><span><b>What is it?${i('chevronDown')}</b><small>A library of styled components for NSH apps.</small></span><span><b>Is it native?${i('chevronDown')}</b><small>Yes: one implementation in Rust, on every platform.</small></span><span><b>Can I restyle it?${i('chevronDown')}</b></span></span>`,
  alert: `<span class="d-alert">${i('info', 16)}<span><b>Heads up</b><small>Your trial ends in three days.</small></span></span>`,
  avatar: `<span class="d-faces">${face(0, 34)}${face(2, 34)}${face(1, 34)}</span>`,
  badge: `<span class="d-badges"><span class="ui-badge is-primary">New</span><span class="ui-badge">Draft</span><span class="ui-badge is-outline">v0.2</span></span>`,
  card: `<span class="d-pop d-card"><img src="${landscape}" alt="" loading="lazy" /><span>${lines(60, 90)}</span></span>`,
  'data-table': `<span class="d-pop d-table"><span class="d-tr d-tr--head"><i class="d-check"></i><span>Customer ${i('chevrons', 11)}</span><small>Status</small><span>Amount</span></span>${table([['Harbor &amp; Pine', 'Paid', '$3,400'], ['Lumen Labs', 'Open', '$1,200'], ['Orbit Freight', 'Late', '$860'], ['Kestrel Health', 'Paid', '$5,120']], true)}</span>`,
  'description-list': `<span class="d-terms"><small>Plan</small><span>Studio</span><small>Seats</small><span>12 of 20</span><small>Renews</small><span>Jan 4, 2027</span></span>`,
  empty: `<span class="d-empty"><span class="d-empty__media">${i('search', 20)}</span><b>No results</b></span>`,
  item: `<span class="d-item">${face(1, 36)}<span><b>${viewers[1].name}</b><small>@${viewers[1].login}</small></span>${button('Invite', 'ui-button--outline')}</span>`,
  glass: `<span class="d-window"><span class="d-window__page">${lines(50, 90, 74, 82)}</span><span class="d-pop d-glass">3 new messages</span></span>`,
  kbd: `<span class="d-keys"><kbd>⌘</kbd><kbd>K</kbd></span>`,
  progress: `<span class="d-progress"><i></i></span>`,
  resizable: `<span class="d-panes"><span>${lines(80, 60)}</span><i></i><span>${lines(90, 70, 84)}</span></span>`,
  'scroll-area': `<span class="d-scroll"><span>${lines(80, 60, 90, 70, 84, 50, 76, 66)}</span><i></i></span>`,
  separator: `<span class="d-split"><span>Docs</span><i></i><span>API</span><i></i><span>Blog</span></span>`,
  shimmer: `<span class="d-shimmer">Thinking it over…</span>`,
  skeleton: `<span class="d-skeleton"><i></i><span>${lines(90, 60)}</span></span>`,
  spinner: `<svg class="d-spinner" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" pathLength="360" transform="rotate(-90 12 12)"/></svg>`,
  table: `<span class="d-table d-table--plain">${table([['INV-2041', 'Paid', '$4,800'], ['INV-2040', 'Open', '$1,250'], ['INV-2039', 'Late', '$3,120']])}</span>`,
  tree: `<span class="d-tree">${row(`${i('chevronDown', 12)}${i('folder')}src`)}${row(`${i('chevronDown', 12)}${i('folder')}components`, 'is-1')}${row(`${i('file')}button.rs`, 'is-2 is-at')}${row(`${i('file')}card.rs`, 'is-2 is-next')}${row(`${i('chevronRight', 12)}${i('folder')}theme`, 'is-1')}${row(`${i('file')}lib.rs`, 'is-1 is-leaf')}</span>`,
};

/** A cell's place on the wall: how many columns and rows it takes, and what it stands on (the page's own gray where it says none). */
export interface Cell {
  id: string;
  size?: 'wide' | 'tall' | 'big';
  tone?: 'tint' | 'solid' | 'night';
}

/** The wall, in reading order; the grid is dense, so small cells later in it fill what larger ones leave. */
export const cells: Cell[] = [
  { id: 'calendar', size: 'big', tone: 'tint' },
  { id: 'button' },
  { id: 'switch' },
  { id: 'toast', size: 'wide', tone: 'solid' },
  { id: 'slider', size: 'wide' },
  { id: 'dropdown-menu', size: 'tall', tone: 'tint' },
  { id: 'avatar' },
  { id: 'checkbox' },
  { id: 'tabs', size: 'wide' },
  { id: 'badge' },
  { id: 'command', size: 'big', tone: 'night' },
  { id: 'spinner' },
  { id: 'stepper', size: 'wide', tone: 'tint' },
  { id: 'date-picker' },
  { id: 'tree', size: 'tall' },
  { id: 'kbd', tone: 'solid' },
  { id: 'input' },
  { id: 'alert', size: 'wide' },
  { id: 'tooltip' },
  { id: 'number-input' },
  { id: 'data-table', size: 'big', tone: 'tint' },
  { id: 'radio-group' },
  { id: 'progress' },
  { id: 'selection-bar', size: 'wide', tone: 'night' },
  { id: 'accordion', size: 'tall' },
  { id: 'toggle-group' },
  { id: 'select' },
  { id: 'item', size: 'wide' },
  { id: 'hover-card', tone: 'tint' },
  { id: 'filter-chip' },
  { id: 'glass' },
  { id: 'dialog', size: 'big', tone: 'solid' },
  { id: 'skeleton' },
  { id: 'textarea' },
  { id: 'file-upload', size: 'wide' },
  { id: 'context-menu', size: 'tall', tone: 'tint' },
  { id: 'button-group' },
  { id: 'time-field' },
  { id: 'pagination', size: 'wide' },
  { id: 'shimmer', tone: 'night' },
  { id: 'popover' },
  { id: 'table', size: 'wide' },
  { id: 'sheet', tone: 'tint' },
  { id: 'combobox' },
  { id: 'toggle' },
  { id: 'card' },
  { id: 'alert-dialog', size: 'wide', tone: 'tint' },
  { id: 'breadcrumb', size: 'wide' },
  { id: 'resizable' },
  { id: 'field' },
  { id: 'description-list', size: 'wide' },
  { id: 'empty' },
  { id: 'scroll-area' },
  { id: 'input-group' },
  { id: 'separator' },
  { id: 'label' },
];
