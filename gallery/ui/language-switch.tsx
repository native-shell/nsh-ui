// The switch over a piece of code: the language it and every other shows in
// (`language.ts`).

import { type Language, LANGUAGES } from "./code-tokens";
import { chooseLanguage, language } from "./language";
import { Segmented } from "./site-ui";

const segments = LANGUAGES.map((l) => ({ value: l.id, label: l.label }));

export function LanguageSwitch() {
  return (
    <Segmented
      accessibilityLabel="Language"
      segments={segments}
      value={language()}
      onChange={(v) => chooseLanguage(v as Language)}
    />
  );
}
