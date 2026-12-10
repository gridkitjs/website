"use client";

import {
  Checkbox,
  ChoiceGroup,
  DateInput,
  DateRangeInput,
  Field,
  FileInput,
  Form,
  FormLayout,
  FormSection,
  MaskedInput,
  MessageSummary,
  NumberInput,
  Select,
  Switch,
  TextInput,
  ToggleGroup,
  type Density,
} from "@gridkitjs/forms";
import { useLocale, useTranslations } from "next-intl";
import {
  assigneeOptions,
  attachments,
  attachmentStatus,
  labelOptions,
  priorityOptions,
  regionOptions,
  statusOptions,
  ticket,
} from "./previewTicket";

interface PreviewFormProps {
  label: string;
  density: Density;
}

/**
 * The form the builder restyles, with a part for nearly every forms token:
 * a section per label position (above, floating on the border, beside),
 * messages of every severity and their summary, the required star and the
 * help button, text, number, date, range, mask and file inputs, selects
 * with their popups and chips, a segmented toggle, cards, a checkbox and a
 * switch, and boxes disabled, read-only and in display mode. Values are
 * set once, uncontrolled, so the inputs can be tried. The locale is the
 * page's, so the server and the browser format numbers and dates alike.
 */
export function PreviewForm({ label, density }: PreviewFormProps) {
  const t = useTranslations("themeBuilder.preview.form");
  const locale = useLocale();

  return (
    <Form
      aria-label={label}
      locale={locale}
      density={density}
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <MessageSummary headingLevel={3} />
      <FormSection
        title={t("ticket.title")}
        description={t("ticket.description")}
        headingLevel={3}
      >
        <FormLayout columns={2}>
          <Field label={t("name")} help={t("nameHelp")} required span="full">
            <TextInput defaultValue={ticket.name} />
          </Field>
          <Field label={t("region")}>
            <Select options={regionOptions} defaultValue={ticket.region} />
          </Field>
          <Field label={t("assignee")}>
            <Select
              options={assigneeOptions}
              defaultValue={ticket.assignee}
              searchable
              clearable
            />
          </Field>
          <Field label={t("status")} span="full">
            <ToggleGroup
              options={statusOptions}
              defaultValue={ticket.status}
              appearance="segmented"
              required
            />
          </Field>
          <Field label={t("priority")} span="full">
            <ChoiceGroup
              options={priorityOptions}
              defaultValue={ticket.priority}
              appearance="card"
              orientation="horizontal"
            />
          </Field>
          <Field label={t("labels")} span="full">
            <Select
              options={labelOptions}
              defaultValue={ticket.labels}
              multiple
            />
          </Field>
          <Field
            label={t("notes")}
            description={t("notesDescription")}
            span="full"
          >
            <TextInput defaultValue={ticket.notes} multiline maxLength={280} />
          </Field>
        </FormLayout>
      </FormSection>
      <FormSection title={t("schedule.title")} headingLevel={3}>
        <FormLayout columns={2}>
          <Field
            label={t("amount")}
            message={{ text: t("amountWarning"), severity: "warning" }}
          >
            <NumberInput
              defaultValue={ticket.amount}
              currency={ticket.currency}
              fractionDigits={2}
              step={50}
              stepper="end"
              suffix={t("amountSuffix")}
            />
          </Field>
          <Field
            label={t("due")}
            message={{ text: t("dueInfo"), severity: "info" }}
          >
            <DateInput defaultValue={ticket.due} />
          </Field>
          <Field label={t("visit")}>
            <DateRangeInput defaultValue={ticket.visit} />
          </Field>
          <Field
            label={t("assetTag")}
            message={{ text: t("assetFound"), severity: "success" }}
          >
            <MaskedInput
              mask=">LL-0000"
              defaultValue={ticket.assetTag}
              monospace
            />
          </Field>
          <Field label={t("attachments")} span="full">
            <FileInput
              defaultValue={attachments}
              status={attachmentStatus}
              multiple
            />
          </Field>
        </FormLayout>
      </FormSection>
      <FormSection
        title={t("customer.title")}
        labelPosition="floating"
        headingLevel={3}
      >
        <FormLayout columns={2}>
          <Field label={t("company")}>
            <TextInput defaultValue={ticket.company} readOnly />
          </Field>
          <Field label={t("email")} message={t("emailError")}>
            <TextInput defaultValue={ticket.email} />
          </Field>
          <Field label={t("accountManager")}>
            <TextInput defaultValue={ticket.accountManager} disabled />
          </Field>
          <Field label={t("customerNumber")} mode="display">
            <TextInput defaultValue={ticket.customerNumber} />
          </Field>
        </FormLayout>
      </FormSection>
      <FormSection
        title={t("notifications.title")}
        labelPosition="start"
        headingLevel={3}
      >
        <Field label={t("updates")}>
          <Checkbox defaultValue={ticket.updates} label={t("updatesLabel")} />
        </Field>
        <Field label={t("urgent")}>
          <Switch defaultValue={ticket.urgent} showStateLabel />
        </Field>
      </FormSection>
    </Form>
  );
}
