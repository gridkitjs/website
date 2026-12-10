import type { ChoiceOption } from "@gridkitjs/forms";

/** Countries for the select examples, grouped by continent. */
export const countryOptions: readonly ChoiceOption<string>[] = [
  { value: "at", label: "Austria", group: "Europe" },
  { value: "fr", label: "France", group: "Europe" },
  { value: "de", label: "Germany", group: "Europe", keywords: ["Deutschland"] },
  { value: "it", label: "Italy", group: "Europe", keywords: ["Italia"] },
  { value: "mk", label: "North Macedonia", group: "Europe" },
  { value: "es", label: "Spain", group: "Europe", keywords: ["España"] },
  { value: "br", label: "Brazil", group: "Americas" },
  { value: "ca", label: "Canada", group: "Americas" },
  { value: "mx", label: "Mexico", group: "Americas" },
  { value: "us", label: "United States", group: "Americas" },
  { value: "in", label: "India", group: "Asia" },
  { value: "jp", label: "Japan", group: "Asia", keywords: ["Nippon"] },
  { value: "kr", label: "South Korea", group: "Asia" },
];

export interface Customer {
  id: number;
  code: string;
  name: string;
  city: string;
  country: string;
}

/** Customers for the lookup example: a code to type, a name to search. */
export const customers: readonly Customer[] = [
  {
    id: 1,
    code: "C-0001",
    name: "Acme Trading Ltd",
    city: "Skopje",
    country: "MK",
  },
  {
    id: 2,
    code: "C-0002",
    name: "Balkan Foods LLC",
    city: "Bitola",
    country: "MK",
  },
  {
    id: 3,
    code: "C-0003",
    name: "Cedar Imports DOO",
    city: "Ohrid",
    country: "MK",
  },
  {
    id: 4,
    code: "C-0004",
    name: "Danube Logistics GmbH",
    city: "Vienna",
    country: "AT",
  },
  {
    id: 5,
    code: "C-0005",
    name: "Elbe Machinery AG",
    city: "Hamburg",
    country: "DE",
  },
  {
    id: 6,
    code: "C-0006",
    name: "Fjord Seafood AS",
    city: "Bergen",
    country: "NO",
  },
  {
    id: 7,
    code: "C-0007",
    name: "Garonne Wines SARL",
    city: "Bordeaux",
    country: "FR",
  },
  {
    id: 8,
    code: "C-0008",
    name: "Hudson Office Supply Inc",
    city: "Albany",
    country: "US",
  },
];
