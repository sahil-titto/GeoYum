import countries from "world-countries";

/**
 * TheMealDB's `strCountry` values (e.g. "France", "DR Congo") match
 * world-countries' common/official names and altSpellings almost 1:1.
 * A couple of countries have been renamed since (e.g. "Turkey" ->
 * "Türkiye") and need a manual override.
 */
const MANUAL_OVERRIDES: Record<string, string> = {
  turkey: "tr",
};

const NAME_TO_CODE = new Map<string, string>();
for (const country of countries) {
  const names = [
    country.name.common,
    country.name.official,
    ...(country.altSpellings ?? []),
  ];
  for (const name of names) {
    NAME_TO_CODE.set(name.toLowerCase().trim(), country.cca2.toLowerCase());
  }
}

export function getCountryCode(countryName: string): string | undefined {
  const key = countryName.toLowerCase().trim();
  return NAME_TO_CODE.get(key) ?? MANUAL_OVERRIDES[key];
}

export function getFlagUrl(countryName: string): string | undefined {
  const code = getCountryCode(countryName);
  return code ? `https://flagcdn.com/w160/${code}.png` : undefined;
}
