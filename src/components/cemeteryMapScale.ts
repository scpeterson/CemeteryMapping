import type { Map } from "maplibre-gl";

const earthCircumferenceMeters = 40_075_016.686;
const cssPixelsPerInch = 96;
const metersPerInch = 0.0254;
const feetPerMeter = 3.28084;

export type MapScale = {
  segments: { width: number; label: string }[];
  totalWidth: number;
  totalLabel: string;
  representativeFraction: string;
};

function niceDistance(meters: number) {
  const exponent = Math.floor(Math.log10(meters));
  const magnitude = 10 ** exponent;
  const normalized = meters / magnitude;
  const niceNormalized = normalized >= 5 ? 5 : normalized >= 2 ? 2 : 1;
  return niceNormalized * magnitude;
}

function formatScaleDistance(meters: number) {
  const feet = meters * feetPerMeter;
  if (feet < 1_000) return `${Math.round(feet).toLocaleString()} ft`;

  const miles = feet / 5_280;
  if (miles < 10) return `${Number(miles.toFixed(miles < 2 ? 2 : 1)).toLocaleString()} mi`;
  return `${Math.round(miles).toLocaleString()} mi`;
}

export function measureScale(map: Pick<Map, "getCenter" | "getZoom">) {
  const latitude = map.getCenter().lat;
  const metersPerPixel =
    (Math.cos((latitude * Math.PI) / 180) * earthCircumferenceMeters) / (512 * 2 ** map.getZoom());
  const denominator = Math.max(1, Math.round((metersPerPixel * cssPixelsPerInch) / metersPerInch));
  const totalDistanceMeters = niceDistance(metersPerPixel * 180);
  const totalWidth = Math.max(80, Math.round(totalDistanceMeters / metersPerPixel));
  const segmentWidth = Math.round(totalDistanceMeters / 2 / metersPerPixel);
  return { denominator, totalDistanceMeters, totalWidth, segmentWidth };
}

type ScaleMetrics = ReturnType<typeof measureScale>;

export function formatScale({
  denominator,
  totalDistanceMeters,
  totalWidth,
  segmentWidth,
}: ScaleMetrics): MapScale {
  const totalLabel = formatScaleDistance(totalDistanceMeters);
  return {
    segments: [
      { width: 0, label: "0" },
      { width: segmentWidth, label: formatScaleDistance(totalDistanceMeters / 2) },
      { width: segmentWidth, label: totalLabel },
    ],
    totalWidth,
    totalLabel,
    representativeFraction: `1:${denominator.toLocaleString()}`,
  };
}

export function watchMapScale(
  map: Pick<Map, "on" | "getCenter" | "getZoom">,
  publish: (scale: MapScale) => void,
) {
  let frame: number | undefined;
  let previous: ScaleMetrics | undefined;

  function update() {
    frame = undefined;
    const next = measureScale(map);
    // The container and each half of the bar round independently.
    if (
      previous &&
      next.denominator === previous.denominator &&
      next.totalDistanceMeters === previous.totalDistanceMeters &&
      next.totalWidth === previous.totalWidth &&
      next.segmentWidth === previous.segmentWidth
    )
      return;
    previous = next;
    publish(formatScale(next));
  }

  function schedule() {
    frame ??= requestAnimationFrame(update);
  }

  const subscriptions = [
    map.on("load", schedule),
    map.on("move", schedule),
    map.on("zoom", schedule),
  ];
  return () => {
    for (const subscription of subscriptions) subscription.unsubscribe();
    if (frame !== undefined) cancelAnimationFrame(frame);
  };
}
