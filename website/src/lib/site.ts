// The website's constants: where it lives and what it links to.

import library from '../../../package.json';

/** The site's base path (`/` at ui.nsh.dev), always ending in a slash. */
export const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

export const SITE_TITLE = 'NSH UI';
/** The library's stage, marked in the header and the footer (the gallery's: `STAGE` in `gallery/ui/brand.tsx`). */
export const STAGE = 'Pre-alpha';
export const SITE_DESCRIPTION =
  'NSH’s official UI library: components and design tokens for apps in TSX or Rust. One theme file restyles every one of them.';
export const REPOSITORY = 'https://github.com/native-shell/nsh-ui';
export const NSH_SITE = 'https://nsh.dev';
export const INSTALL = 'nsh add nsh-ui';
/** The same with the charts, a feature of their own. No release has it yet: with the one that does, this is
 * `${INSTALL} --features chart`. */
export const CHART_INSTALL = 'nsh add github:native-shell/nsh-ui --rev main --features chart';
/** The command that gives a coding agent the library's skill. */
export const SKILL_INSTALL = 'npx skills add native-shell/nsh-ui';
/** The library's release tag at the version this build is of (`v0.2.0`), which npm takes its MCP server by. */
export const RELEASE = `v${library.version}`;
/** The command that gives Claude Code the library's MCP server at the release (the Agent skill page has the other
 * clients'). */
export const MCP_INSTALL = `claude mcp add nsh-ui -- npx -y github:native-shell/nsh-ui#${RELEASE}`;

/** A page of the gallery (`button`), or the site's root for `''`. */
export const href = (id = '') => `${BASE}${id}`;
