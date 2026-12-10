"use client";

import { Field, Form, TextInput } from "@gridkitjs/forms";
import type { ExampleMeta } from "../meta";

export const meta: ExampleMeta = {
  id: "text-input",
  title: "Single-line and multiline text",
  description:
    "Type past the title's limit, clear it with the button, and write a few lines of notes to watch the box grow.",
  minHeight: 248,
};

export function TextInputExample() {
  return (
    <Form
      aria-label="Ticket"
      locale="en-US"
      className="max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <Field label="Title" description="Up to 40 characters" required>
        <TextInput
          name="title"
          defaultValue="Checkout fails on the last step"
          maxLength={40}
          clearable
        />
      </Field>
      <Field label="Notes">
        <TextInput
          name="notes"
          multiline
          minRows={2}
          maxRows={6}
          placeholder="What happened, and when?"
        />
      </Field>
    </Form>
  );
}
