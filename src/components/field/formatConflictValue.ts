export function formatConflictValue(
  value: unknown,
  options: readonly { id: string; label: string }[],
) {
  if (value == null) return "(blank)";
  if (typeof value === "string")
    return options.find((option) => option.id === value)?.label ?? value;
  return JSON.stringify(value);
}
