"use client";

import { Field, Form } from "@gridkitjs/forms";
import {
  Lookup,
  type LookupOption,
  type LookupPicker,
} from "@gridkitjs/forms-lookup";
import type { ColumnDefinition } from "@gridkitjs/react";
import { customers, type Customer } from "../formFixtures";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "lookup-grid",
  title: "A lookup with a grid",
  description:
    "Type a code such as C-0004 and press Enter, or type part of a name to compare customers in the dropdown grid; F4 or the search button opens the picker.",
  minHeight: 109,
};

function toOption(customer: Customer): LookupOption<number, Customer> {
  return {
    value: customer.id,
    label: customer.code,
    description: customer.name,
    columns: { city: customer.city },
    data: customer,
  };
}

const options = customers.map(toOption);

const columns: readonly ColumnDefinition<Customer>[] = [
  { field: "code", label: "Code", width: 100 },
  { field: "name", label: "Name", width: 240 },
  { field: "city", label: "City", width: 120 },
  { field: "country", label: "Country", width: 100 },
];

const picker: LookupPicker<number, Customer> = {
  rows: customers,
  toOption,
  columns,
};

export function LookupGridExample() {
  return (
    <Form
      aria-label="Invoice"
      locale="en-US"
      className="max-w-xl"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <Field label="Customer">
        <Lookup
          name="customer"
          options={options}
          defaultValue={1}
          dropdown="grid"
          picker={picker}
          descriptions={[
            { id: "description", label: "Name" },
            { id: "city", label: "City", width: "8rem" },
          ]}
        />
      </Field>
    </Form>
  );
}
