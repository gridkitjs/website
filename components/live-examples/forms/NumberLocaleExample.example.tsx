"use client";

import { useState } from "react";
import {
  Field,
  Form,
  NumberInput,
  ToggleGroup,
  type ChoiceOption,
} from "@gridkitjs/forms";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "number-locale",
  title: "Numbers in a locale, with a currency",
  description:
    "Switch the locale and watch the same numbers regroup; type or paste into a box, then leave it to see the value formatted.",
  minHeight: 282,
};

type Locale = "en-US" | "de-DE" | "ja-JP";

const locales: readonly ChoiceOption<Locale>[] = [
  { value: "en-US", label: "English (US)" },
  { value: "de-DE", label: "Deutsch" },
  { value: "ja-JP", label: "日本語" },
];

/** Each locale's currency, so the price shows the decimals its currency has. */
const currencies: Record<Locale, string> = {
  "en-US": "USD",
  "de-DE": "EUR",
  "ja-JP": "JPY",
};

export function NumberLocaleExample() {
  const [locale, setLocale] = useState<Locale>("de-DE");

  return (
    <div className="max-w-md space-y-6">
      <Field label="Locale" necessityIndicator="none">
        <ToggleGroup
          appearance="segmented"
          options={locales}
          value={locale}
          required
          onChange={({ value }) => {
            if (value !== null) setLocale(value);
          }}
        />
      </Field>
      <Form
        aria-label="Order line"
        locale={locale}
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Field label="Quantity">
          <NumberInput
            name="quantity"
            defaultValue={1250}
            integer
            min={0}
            stepper="end"
          />
        </Field>
        <Field label="Unit price" description={currencies[locale]}>
          <NumberInput
            name="price"
            defaultValue={1234.5}
            currency={currencies[locale]}
            min={0}
          />
        </Field>
      </Form>
    </div>
  );
}
