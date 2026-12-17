import { useState } from "react";
import releaseNotes from "../data/releaseNotes.json";
import { Modal } from "./ui/Modal";

const releases: Record<string, { date: string; changes: string[] }> = releaseNotes;
const versions = Object.keys(releases).sort((a, b) => b.localeCompare(a, "en", { numeric: true }));

function releaseLabel(version: string) {
  const date = releases[version]?.date;
  if (!date) return `v${version}`;
  const [year, month, day] = date.split("-");
  return `v${version} - ${month}/${day}/${year}`;
}

export default function WhatsNewPanel({
  version,
  onClose,
}: {
  version: string;
  onClose: () => void;
}) {
  const [selectedVersion, setSelectedVersion] = useState(version);
  const changes = releases[selectedVersion]?.changes;
  return (
    <Modal className="whats-new-panel" label="What's new" onClose={onClose}>
      <button type="button" onClick={onClose}>
        Close
      </button>
      <h2>What's new</h2>
      <label className="release-selector">
        Release version
        <select
          value={selectedVersion}
          onChange={(event) => setSelectedVersion(event.target.value)}
        >
          {!releases[version] ? <option value={version}>{releaseLabel(version)}</option> : null}
          {versions.map((value) => (
            <option key={value} value={value}>
              {releaseLabel(value)}
            </option>
          ))}
        </select>
      </label>
      {changes ? (
        <ul>
          {changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      ) : (
        <p>No notes for this version.</p>
      )}
    </Modal>
  );
}
