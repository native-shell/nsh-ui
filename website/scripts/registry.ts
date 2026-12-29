// Writes the registry's color themes from the palettes the theme studio
// offers (`gallery/create.ts`), so a theme taken from `registry/` and the
// same look in the studio are one, and the module the MCP server makes a
// look's theme with (`mcp/look.mjs`: the server runs in plain Node, from the
// package, which has no gallery). Run from `website/`:
// `bun scripts/registry.ts`; with `--check` it writes nothing and fails when
// a file is out of date (`scripts/build-site.sh` runs that).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as source from '../../gallery/create';

const { axes, axisNames, compose, encode, looks, palette, plain, shuffle, themeOf } = source;

const dir = join(import.meta.dir, '../../registry');
const check = process.argv.includes('--check');
const themes: Record<string, { title: string; description: string }> = {
  longbridge: { title: 'Longbridge', description: 'The colors of longbridge.com: teal, mint in dark, on cool white and slate over ink, with blue, violet, amber and pink in the charts.' },
  violet: { title: 'Violet', description: 'A deep violet on white and zinc grays, with charts of many colors that start from it.' },
  blue: { title: 'Blue', description: 'The blue and the silver grays of apple.com: white tiles on a pale gray page, graphite ones on black.' },
  paper: { title: 'Paper', description: 'Ink blue on parchment, with warm grays throughout and one accent only.' },
};

// NSH refuses a theme file whose length names a token the file does not have, so every option writes plain numbers.
for (const axis of axisNames) {
  for (const { id } of axes[axis].options) {
    for (const [name, value] of Object.entries(compose({ ...plain, [axis]: id }).theme ?? {})) {
      if (value.includes('var(')) throw new Error(`${axis} "${id}": ${name} is ${value}, not a number`);
    }
  }
}

const index = JSON.parse(readFileSync(join(dir, 'registry.json'), 'utf8'));
const write = (name: string, value: unknown) => {
  const path = join(dir, name);
  const text = `${JSON.stringify(value, null, 2)}\n`;
  let now = '';
  try {
    now = readFileSync(path, 'utf8');
  } catch {}
  if (now === text) return;
  if (check) {
    console.error(`registry/${name} is out of date: run \`bun scripts/registry.ts\` in website/`);
    process.exit(1);
  }
  writeFileSync(path, text);
};

for (const [name, words] of Object.entries(themes)) {
  const { choices } = looks.find((l) => l.id === name)!;
  write(`${name}.json`, {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name,
    type: 'registry:theme',
    ...words,
    cssVars: palette(choices.base, choices.accent),
  });
}

const items = ['shadcn', 'nsh', 'market', 'console', 'showcase', 'soft', 'crisp', 'sharp', 'editorial', 'compact', ...Object.keys(themes)].map((name) => {
  const { type, title, description } = JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'));
  return { name, type, title, description };
});
write('registry.json', { ...index, items });

// Compared by what it answers, not by its text, which another release of Bun may write otherwise.
const module = join(import.meta.dir, '../../mcp/look.mjs');
const codes = looks.flatMap(({ choices }) => source.densities.map((d) => encode(choices, d.id)));
for (const axis of axisNames) for (const { id } of axes[axis].options) codes.push(encode({ ...plain, [axis]: id }));
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 300; i++) codes.push(encode(shuffle(plain, [], random)));
const answers = (themes: (code: string) => unknown) => JSON.stringify(codes.map(themes));
const built = existsSync(module) ? ((await import(module)) as { themeOf: typeof themeOf }) : null;
if (!built || answers(built.themeOf) !== answers(themeOf)) {
  if (check) {
    console.error('mcp/look.mjs is out of date: run `bun scripts/registry.ts` in website/');
    process.exit(1);
  }
  const result = await Bun.build({ entrypoints: [join(import.meta.dir, 'look-module.ts')], target: 'node', format: 'esm' });
  const text = (await result.outputs[0].text()).replace(/^\/\/ \.\.\/.*\n/gm, '');
  writeFileSync(module, `// Written by \`website/scripts/registry.ts\` from \`gallery/create.ts\`: do not edit.\n${text}`);
}
