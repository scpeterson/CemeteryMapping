import { createRoot } from "react-dom/client";
import { ControlPointCollector } from "../src/components/ControlPointCollector";
import "maplibre-gl/dist/maplibre-gl.css";
import "../src/styles.css";
import "../src/components/control-points.css";

const root = createRoot(document.getElementById("root")!);
root.render(
  <ControlPointCollector
    data={{ sections: [], lots: [], graves: [], headstones: [] }}
    onClose={() => root.unmount()}
  />,
);
