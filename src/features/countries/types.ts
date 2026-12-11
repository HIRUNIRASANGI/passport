export type Continent = {
  code: string;
  name: string;
};

/** Fields needed for list cards. */
export type CountrySummary = {
  /** ISO 3166-1 alpha-2 code, e.g. "LK". Used as the item ID. */
  code: string;
  name: string;
  capital: string | null;
  emoji: string;
  currency: string | null;
  continent: Continent;
};

export type Language = {
  code: string;
  name: string;
  native: string | null;
};

export type Region = {
  code: string | null;
  name: string;
};

/** Everything the Details screen shows. */
export type CountryDetails = CountrySummary & {
  native: string;
  phone: string;
  currencies: string[];
  languages: Language[];
  states: Region[];
};
