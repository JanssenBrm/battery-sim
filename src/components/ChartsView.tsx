// src/components/ChartsView.tsx
import Plot from "react-plotly.js";
import type { TimeseriesRow } from "./UploadPanel";
import { Alert } from "@heroui/react";
import type { BatteryConfig } from "./ControlsPanel";

function toKW(kwh: number, intervalMinutes: number) {
  if (!intervalMinutes) return 0;
  return kwh / (intervalMinutes / 60);
}

export default function ChartsView({
  timeseries,
  battery,
  simulation,
}: {
  timeseries: TimeseriesRow[] | null;
  battery: BatteryConfig;
  simulation: any;
}) {
  if (!timeseries)
    return (
      <div>
        <Alert
          color="warning"
          title="Geen data beschikbaar"
          description={
            'Geen data geladen. Gebruik "Laad voorbeeld CSV" of upload eigen CSV.'
          }
        ></Alert>
      </div>
    );

  const totalPoints = timeseries.length;

  // Build common arrays
  const ts = timeseries.map((r) => r.ts);
  const importBefore = timeseries.map((r) => r.import_kWh);
  const exportBefore = timeseries.map((r) => -r.export_kWh);
  const importAfter = simulation
    ? simulation.timeseries.map((r: any) => r.import_after)
    : [];
  const exportAfter = simulation
    ? simulation.timeseries.map((r: any) => -r.export_after)
    : [];
  const soc = simulation ? simulation.timeseries.map((r: any) => r.soc) : [];
  const batteryStatus = simulation
    ? simulation.timeseries.map(
        (r: any) => (r.soc / battery.capacity_kWh) * 100
      )
    : [];

  // find peaks in kWh per interval
  const peakBefore_kWh = Math.max(...importBefore, 0);
  const peakAfter_kWh = importAfter.length ? Math.max(...importAfter, 0) : 0;
  const idxPeakBefore = importBefore.indexOf(peakBefore_kWh);
  const idxPeakAfter = importAfter.length
    ? importAfter.indexOf(peakAfter_kWh)
    : -1;

  const intervalMinutes = 15;

  // prepare peak markers (as small scatter points)
  const peakMarkers = [
    idxPeakBefore >= 0
      ? {
          x: [ts[idxPeakBefore]],
          y: [peakBefore_kWh],
          name: "Piek vóór (kWh)",
          mode: "markers+text",
          text: [
            `${peakBefore_kWh.toFixed(3)} kWh\n(${toKW(
              peakBefore_kWh,
              intervalMinutes
            ).toFixed(2)} kW)`,
          ],
          textposition: "top center",
          marker: { size: 8 },
        }
      : null,
    idxPeakAfter >= 0
      ? {
          x: [ts[idxPeakAfter]],
          y: [peakAfter_kWh],
          name: "Piek ná (kWh)",
          mode: "markers+text",
          text: [
            `${peakAfter_kWh.toFixed(3)} kWh\n(${toKW(
              peakAfter_kWh,
              intervalMinutes
            ).toFixed(2)} kW)`,
          ],
          textposition: "bottom center",
          marker: { size: 8 },
        }
      : null,
  ].filter(Boolean);

  return (
    <div className="bg-white border-1 border-neutral-200 p-5 rounded-lg flex flex-col gap-2 flex-1">
      <Plot
        data={[
          {
            x: ts,
            y: importBefore,
            type: "scattergl",
            mode: "lines",
            name: "Afname (voor, kWh/interval)",
            hovertemplate: "%{x}<br>Afname: %{y:.4f} kWh<extra></extra>",
          },
          {
            x: ts,
            y: exportBefore,
            type: "scattergl",
            mode: "lines",
            name: "Injectie (voor, kWh/interval)",
            hovertemplate: "%{x}<br>Injectie: %{y:.4f} kWh<extra></extra>",
          },
          ...(simulation
            ? [
                {
                  x: ts,
                  y: importAfter,
                  type: "scattergl",
                  mode: "lines",
                  name: "Afname (na, kWh/interval)",
                  line: { dash: "dash" },
                  hovertemplate:
                    "%{x}<br>Afname (na): %{y:.4f} kWh<extra></extra>",
                },
                {
                  x: ts,
                  y: exportAfter,
                  type: "scattergl",
                  mode: "lines",
                  name: "Injectie (na, kWh/interval)",
                  line: { dash: "dash" },
                  hovertemplate:
                    "%{x}<br>Injectie (na): %{y:.4f} kWh<extra></extra>",
                },
              ]
            : []),
          // SOC on secondary y-axis
          ...(soc.length
            ? [
                {
                  x: ts,
                  y: soc,
                  type: "scattergl",
                  mode: "lines",
                  name: "SOC (kWh)",
                  yaxis: "y2",
                  hovertemplate: "%{x}<br>SOC: %{y:.3f} kWh<extra></extra>",
                },
                {
                  x: ts,
                  y: batteryStatus,
                  type: "scattergl",
                  mode: "lines",
                  name: "Batterij Status (%)",
                  yaxis: "y3",
                  hovertemplate:
                    "%{x}<br>Batterij Status: %{y:.3f}%<extra></extra>",
                },
              ]
            : []),
          // peak markers
          ...(peakMarkers as any[]),
        ]}
        layout={{
          title: `Overzicht - ${totalPoints} points)`,
          autosize: true,
          xaxis: { rangeslider: { visible: true } },
          yaxis: { title: "kWh per interval" },
          yaxis2: { title: "SOC (kWh)", overlaying: "y", side: "right" },
          yaxis3: {
            title: "Batterij Status (%)",
            overlaying: "y2",
            side: "right",
          },
          legend: { orientation: "h" },
          margin: { t: 40, b: 40, l: 40, r: 20 },
        }}
        style={{ width: "100%", height: "100%" }}
        config={{ responsive: true }}
      />
    </div>
  );
}
