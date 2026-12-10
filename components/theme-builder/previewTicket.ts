import type {
  ChoiceOption,
  DateRangeValue,
  FileItem,
  FileStatus,
  PlainDate,
  ToggleOption,
} from "@gridkitjs/forms";

/**
 * The ticket the preview form edits, and the choices its fields offer:
 * sample data, as the preview grid's rows are, so it is not translated.
 * Regions and statuses are the preview grid's own. Every value is a fixed
 * literal, so the server and the browser render the same form.
 */

function choices(labels: readonly string[]): ChoiceOption<string>[] {
  return labels.map((label) => ({ value: label, label }));
}

export const regionOptions = choices([
  "North",
  "South",
  "East",
  "West",
  "Central",
]);

export const statusOptions: ToggleOption<string>[] = choices([
  "Open",
  "Pending",
  "Closed",
  "Escalated",
]);

/** More people than the select's popup shows at once, so its list scrolls. */
export const assigneeOptions = choices([
  "Amara Okafor",
  "Ben Lindqvist",
  "Chen Wei",
  "Dana Whitfield",
  "Elif Demir",
  "Farid Haddad",
  "Grace Mbeki",
  "Hugo Moreau",
  "Ines Carvalho",
  "Jonas Becker",
  "Keiko Tanaka",
  "Luis Ortega",
]);

export const priorityOptions: ChoiceOption<string>[] = [
  { value: "low", label: "Low", description: "Within a week" },
  { value: "normal", label: "Normal", description: "Within two days" },
  { value: "high", label: "High", description: "The same day" },
];

export const labelOptions = choices([
  "Hardware",
  "Network",
  "On site",
  "Warranty",
  "Billing",
]);

const due: PlainDate = "2026-03-16";

/** Open at the end, so its empty segments show their placeholders. */
const visit: DateRangeValue = { start: "2026-03-12", end: null };

export const ticket = {
  name: "Gateway at the north depot keeps rebooting",
  region: "North",
  assignee: "Dana Whitfield",
  status: "Pending",
  priority: "high",
  labels: ["Hardware", "On site"],
  notes:
    "Reboots every few hours since the firmware update. Bring a spare power supply.",
  amount: 2313,
  currency: "EUR",
  due,
  visit,
  /** Raw, as the mask stores it: two letters and four digits. */
  assetTag: "NG0412",
  company: "Northwind Depot",
  email: "depot.northwind.example",
  accountManager: "Sam Lindqvist",
  customerNumber: "C-10442",
  updates: true,
  urgent: true,
};

/** One file uploaded, one still uploading, so a progress bar shows. */
export const attachments: readonly FileItem[] = [
  {
    kind: "existing",
    key: "survey",
    name: "site-survey.pdf",
    size: 482_000,
    type: "application/pdf",
  },
  {
    kind: "existing",
    key: "log",
    name: "gateway-log.txt",
    size: 12_400,
    type: "text/plain",
  },
];

export const attachmentStatus: Readonly<Record<string, FileStatus>> = {
  survey: { kind: "uploaded" },
  log: { kind: "uploading", progress: 0.6 },
};
