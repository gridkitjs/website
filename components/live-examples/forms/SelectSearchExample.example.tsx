"use client";

import { Field, Form, Select } from "@gridkitjs/forms";
import { countryOptions } from "../formFixtures";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "select-search",
  title: "Searchable and multiple selects",
  description:
    "Type part of a name (or a keyword such as Deutschland) to filter; in the second select, tick several countries and remove one by its chip.",
  minHeight: 196,
};

export function SelectSearchExample() {
  return (
    <Form
      aria-label="Shipping"
      locale="en-US"
      className="max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <Field label="Ship from">
        <Select
          name="origin"
          options={countryOptions}
          defaultValue="fr"
          searchable
          clearable
        />
      </Field>
      <Field label="Ship to" description="Choose up to five">
        <Select
          name="destinations"
          options={countryOptions}
          defaultValue={["de", "jp"]}
          multiple
          searchable
          maxCount={5}
        />
      </Field>
    </Form>
  );
}
