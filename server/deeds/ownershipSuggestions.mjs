// Conservative suggestions from labeled deed fields. Extracted text is data, never instructions.
const clean = value => String(value ?? "").replace(/\s+/gu, " ").trim();
const blank = () => ({ firstName: "", lastName: "", fullAddress: "", municipality: "", state: "", zip: "", shareNumerator: "", shareDenominator: "" });
const states = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI".split(" "));

function labeledBlock(lines, label, stop) {
  const start = lines.findIndex(line => label.test(line));
  if (start < 0) return "";
  const result = [lines[start].replace(label, "")];
  for (let i = start + 1; i < Math.min(lines.length, start + 3); i++) {
    if (stop.test(lines[i]) || !lines[i]) break;
    result.push(lines[i]);
  }
  return clean(result.join(" "));
}

export function suggestDeedOwnership(text) {
  const lines = String(text).split(/\r?\n/u).map(clean);
  const warnings = ["Check every suggested field against the deed. OCR can misread names, addresses and dates.",
    "Deed holders may differ from current owners. Review ownership history before recording a new event."];
  const names = labeledBlock(lines, /^(?:grantee(?:\(s\)|s)?|purchaser(?:\(s\)|s)?|deed holder(?:\(s\)|s)?)\s*:\s*/iu,
    /^(?:address|description|section|plot|deed date|effective date|date|this deed|in consideration)\b/iu);
  const address = labeledBlock(lines, /^(?:mailing\s+)?address\s*:\s*/iu,
    /^(?:description|section|plot|deed date|effective date|date|this deed|grantee|price|size)\b/iu);
  const addressFields = blank();
  const match = /^(.*?)[,\s]+([A-Za-z][A-Za-z .'-]*?)[,\s]+([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/u.exec(address);
  // A comma makes the street/city boundary explicit; otherwise recognize a street suffix.
  if (match && states.has(match[3])) {
    const parts = /^(.*\b(?:Street|St\.?|Road|Rd\.?|Drive|Dr\.?|Avenue|Ave\.?|Lane|Ln\.?|Court|Ct\.?|Boulevard|Blvd\.?|Way|Circle|Cir\.?|Place|Pl\.?|Terrace|Ter\.?)(?:\s+(?:Apt|Unit|Suite|#)\s*\S+)?)[,\s]+(.+)$/iu.exec(`${match[1]} ${match[2]}`);
    const comma = /^(.*),\s*([^,]+)$/u.exec(`${match[1]} ${match[2]}`);
    const split = comma ?? parts;
    if (split) {
      addressFields.fullAddress = clean(split[1]);
      addressFields.municipality = clean(split[2]);
      addressFields.state = match[3];
      addressFields.zip = match[4];
    } else warnings.push("The street/city boundary is uncertain. Enter the address from the source text.");
  } else if (address) warnings.push("The mailing address could not be separated reliably. Enter it from the source text.");
  else warnings.push("No labeled mailing address was found.");

  const owners = [];
  const people = names.split(/\s*(?:&|;|\band\b)\s*/iu).filter(Boolean);
  if (people.length > 0 && people.length <= 20) {
    for (const person of people) {
      const candidate = clean(person);
      if (!/^[\p{L}\p{M} .,'’-]{2,240}$/u.test(candidate) || /\b(?:trust|estate|church|inc|llc|association)\b/iu.test(candidate)) {
        warnings.push("A deed holder is not clearly an individual name. Enter that holder manually.");
        continue;
      }
      const comma = /^([^,]+),\s*(.+)$/u.exec(candidate);
      const tokens = candidate.split(" ");
      if (comma) owners.push({ ...addressFields, firstName: clean(comma[2]), lastName: clean(comma[1]) });
      else if (tokens.length >= 2 && !/^[A-Z]\.?$/iu.test(tokens.at(-1))) {
        owners.push({ ...addressFields, firstName: tokens.slice(0, -1).join(" "), lastName: tokens.at(-1) });
      } else {
        // Do not silently infer a spouse's surname from a joint-name abbreviation.
        owners.push({ ...addressFields, firstName: candidate, lastName: "" });
        warnings.push(`Confirm the surname for ${candidate}; it was not explicit in the deed holder text.`);
      }
    }
  }
  if (owners.length > 1 && addressFields.fullAddress) warnings.push("The same mailing address was suggested for each holder. Confirm each person’s address.");
  if (!owners.length) warnings.push("No individual deed holders were recognized. Enter the owners manually.");

  // Only an explicit, unambiguous deed/effective date is proposed; signature dates may disagree.
  const dateLine = lines.find(line => /^(?:deed date|effective date)\s*:/iu.test(line));
  const iso = dateLine?.match(/:\s*(\d{4}-\d{2}-\d{2})\s*$/u)?.[1];
  const effectiveDate = iso && !Number.isNaN(Date.parse(`${iso}T00:00:00Z`))
    && new Date(`${iso}T00:00:00Z`).toISOString().slice(0, 10) === iso ? iso : "";
  if (!effectiveDate) warnings.push("Confirm the deed's effective date manually; signature dates are not selected automatically.");
  const plotText = clean(lines.filter(line => /(?:description of plot|section\s*:|plot\s*#)/iu.test(line)).join(" ")).slice(0, 500);
  return { owners, effectiveDate, holderText: names.slice(0, 1000), addressText: address.slice(0, 1000), plotText,
    warnings, text: String(text).slice(0, 80000) };
}
