"use client";

import { Field, Form, NumberInput } from "@gridkitjs/forms";
import { EventLog, useEventLog } from "../EventLog";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "form-events",
  title: "onInput, onChange and onCommit",
  description:
    "Type into the box: every edit logs onInput, a new number logs onChange, and Enter or leaving logs onCommit.",
  minHeight: 230,
};

export function FormEventsExample() {
  const { entries, record } = useEventLog(8);

  return (
    <div className="max-w-md">
      <Form
        aria-label="Discount"
        locale="en-US"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Field
          label="Discount"
          description="A trailing zero fires onInput, not onChange"
        >
          <NumberInput
            name="discount"
            defaultValue={1.5}
            min={0}
            onInput={({ text }) => {
              record(`onInput — text "${text}"`);
            }}
            onChange={({ previousValue, value, source }) => {
              record(
                `onChange — ${String(previousValue)} to ${String(value)} (${source})`,
              );
            }}
            onCommit={({ value, changed, trigger }) => {
              record(
                `onCommit — ${String(value)} by ${trigger}${changed ? "" : ", unchanged"}`,
              );
            }}
          />
        </Field>
      </Form>
      <EventLog
        entries={entries}
        emptyText="Type into the box above to see its events fire."
      />
    </div>
  );
}
