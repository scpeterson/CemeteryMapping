export function formatReportValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "number")
    return Number.isInteger(value)
      ? String(value)
      : value.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (typeof value === "boolean") return String(value);
  if (typeof value !== "string") return "—";
  return /^\d{4}-\d{2}-\d{2}T/u.test(value) ? value.slice(0, 10) : value;
}
