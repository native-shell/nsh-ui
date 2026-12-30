// The switch over a piece of code: the language it and every other shows in
// (`language.ts`).

import { ToggleGroup, ToggleGroupItem } from "nsh-ui";
import { type Language, LANGUAGES } from "./code-tokens";
import { chooseLanguage, language } from "./language";

export function LanguageSwitch() {
  return (
    <ToggleGroup
      size="sm"
      spacing={0.5}
      value={[language()]}
      onChange={(e) => e.value[0] && chooseLanguage(e.value[0] as Language)}
      accessibilityLabel="Language"
    >
      {LANGUAGES.map((l) => (
        // The code's ground is close to the pressed fill: the words tell which it is as well.
        <ToggleGroupItem value={l.id} labelClass={language() === l.id ? "" : "text-muted-foreground"}>
          {l.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
