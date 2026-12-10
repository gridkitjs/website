"use client";

import {
  commonDatePresets,
  DateRangeInput,
  Field,
  Form,
  type DatePreset,
  type DateRangeValue,
} from "@gridkitjs/forms";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "date-range-presets",
  title: "A date range with presets",
  description:
    "Open the calendar to pick two days or choose a preset beside it, or type either end; the span shows after the dates.",
  minHeight: 118,
};

const presets: readonly DatePreset<DateRangeValue>[] = [
  ...commonDatePresets,
  {
    id: "q1-2026",
    label: "Q1 2026",
    value: { start: "2026-01-01", end: "2026-04-01" },
  },
];

export function DateRangePresetsExample() {
  return (
    <Form
      aria-label="Report"
      locale="en-US"
      className="max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <Field label="Report period" description="Pick, choose a preset or type">
        <DateRangeInput
          name="period"
          presets={presets}
          defaultValue={{ start: "2026-03-02", end: "2026-03-14" }}
          showSpan
          clearable
        />
      </Field>
    </Form>
  );
}
