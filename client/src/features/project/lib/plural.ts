const rules = new Intl.PluralRules("uk")

export function plural(count: number, [one, few, many]: [string, string, string]) {
  const rule = rules.select(count)
  return rule === "one" ? one : rule === "few" ? few : many
}
