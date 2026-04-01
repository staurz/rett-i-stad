import countriesNo from "@/data/countries-no.json";
import type { Country } from "./types";
import type { Language } from "./i18n";

const noNames = countriesNo as Record<string, { name: string; capital: string }>;

export function getLocalizedCountryName(country: Country, language: Language): string {
  if (language === "no" && noNames[country.code]) {
    return noNames[country.code].name;
  }
  return country.name;
}

export function getLocalizedCapitalName(country: Country, language: Language): string {
  if (language === "no" && noNames[country.code]) {
    return noNames[country.code].capital;
  }
  return country.capital;
}
