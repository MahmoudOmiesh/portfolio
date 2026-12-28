import { normalizeTokens, Prism } from "prism-react-renderer";

Prism.languages.insertBefore("typescript", "operator", {
  "type-name": /\b[A-Z][\w$]*\b/,
  property: /\b[a-z_]\w*(?=\s*:)/,
});

export function highlight(source: string, language: string) {
  const grammar = Prism.languages[language];

  return normalizeTokens(grammar ? Prism.tokenize(source, grammar) : [source]);
}
