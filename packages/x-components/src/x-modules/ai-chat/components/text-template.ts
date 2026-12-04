/**
 * Fills the `{name}` placeholders of a text with the given values. Placeholders without a value
 * are kept as they are.
 *
 * @param template - The text, with `{name}` placeholders.
 * @param values - The values of the placeholders, by name.
 * @returns The text with the placeholders filled.
 * @internal
 */
export function fillTextTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  )
}
