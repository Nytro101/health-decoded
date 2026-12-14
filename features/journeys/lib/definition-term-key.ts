/** Turns a glossary term into its public key, e.g. "Hypoglycemia (low blood sugar)" → "hypoglycemia-low-blood-sugar". */
export function definitionTermKey(term: string) {
  return term
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}
