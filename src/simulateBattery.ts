// src/simulateBattery.ts
// src/simulateBattery.ts
import type { TimeseriesRow } from "./components/UploadPanel";
import type { BatteryConfig } from "./components/ControlsPanel";

type Prices = { price_in: number; price_out: number };

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

export default function simulateBattery(
  timeseries: TimeseriesRow[],
  battery: BatteryConfig,
  prices: Prices
) {
  if (!timeseries) return null;
  const dtHours = 15 / 60; // 0.25
  const eff = clamp(battery.roundTripEff, 0.01, 1);
  const effCharge = Math.sqrt(eff);
  const effDischarge = Math.sqrt(eff);

  let soc = clamp(
    battery.initialSOC_kWh ?? battery.capacity_kWh * 0.5,
    0,
    battery.capacity_kWh
  );
  const outSeries: any[] = [];
  let sumImportBefore = 0,
    sumExportBefore = 0,
    sumImportAfter = 0,
    sumExportAfter = 0;

  // Peak trackers (kW)
  let peakBefore_kW = 0;
  let peakAfter_kW = 0;

  // Count entries above threshold
  const peakThreshold_kW = battery.peakCap_kW ?? 3.0;
  let intervalsAboveBefore = 0;
  let intervalsAboveAfter = 0;

  for (const row of timeseries) {
    const import_kWh = row.import_kWh || 0;
    const export_kWh = row.export_kWh || 0;
    sumImportBefore += import_kWh;
    sumExportBefore += export_kWh;

    let surplus = export_kWh;
    let deficit = import_kWh;
    let charged_kWh = 0;
    let discharged_kWh = 0;

    // Helpers: energy limits per step
    const maxChargeEnergy = battery.maxCharge_kW * dtHours;
    const maxDischargeEnergy = battery.maxDischarge_kW * dtHours;
    const inverterEnergyLimit = battery.inverterLimit_kW * dtHours;

    // if (row.ts === "2025-03-20T09:15:00") {
    //   debugger;
    // }

    // charge only from surplus
    if (surplus > 0 && soc < battery.capacity_kWh) {
      const room = battery.capacity_kWh - soc;
      const canCharge = Math.min(
        surplus,
        maxChargeEnergy,
        room / effCharge,
        inverterEnergyLimit
      );
      charged_kWh = Math.max(0, canCharge);
      soc += charged_kWh * effCharge;
      surplus -= charged_kWh;
    }
    // discharge to cover deficit
    if (deficit > 0 && soc > 0) {
      const availableDelivered = soc * effDischarge;
      const canDischarge = Math.min(
        deficit,
        maxDischargeEnergy,
        availableDelivered,
        inverterEnergyLimit
      );
      discharged_kWh = Math.max(0, canDischarge);
      soc -= discharged_kWh / effDischarge;
      deficit -= discharged_kWh;
    }
    if (surplus > 0 && soc < battery.capacity_kWh) {
      const room = battery.capacity_kWh - soc;
      const canCharge = Math.min(
        surplus,
        maxChargeEnergy,
        room / effCharge,
        inverterEnergyLimit
      );
      charged_kWh = canCharge;
      soc += charged_kWh * effCharge;
      surplus -= charged_kWh;
    }

    const import_after = Math.max(deficit, 0);
    const export_after = Math.max(surplus, 0);

    sumImportAfter += import_after;
    sumExportAfter += export_after;

    // compute powers (kW) for peak analysis
    const importBefore_kW = import_kWh / dtHours; // kW
    const importAfter_kW = import_after / dtHours; // kW

    if (importBefore_kW > peakBefore_kW) peakBefore_kW = importBefore_kW;
    if (importAfter_kW > peakAfter_kW) peakAfter_kW = importAfter_kW;

    if (importBefore_kW > peakThreshold_kW) intervalsAboveBefore += 1;
    if (importAfter_kW > peakThreshold_kW) intervalsAboveAfter += 1;

    outSeries.push({
      ts: row.ts,
      import_before: import_kWh,
      export_before: export_kWh,
      charged_kWh,
      discharged_kWh,
      soc: clamp(soc, 0, battery.capacity_kWh),
      import_after,
      export_after,
      importBefore_kW,
      importAfter_kW,
    });
  }

  const cost_before =
    sumImportBefore * prices.price_in - sumExportBefore * prices.price_out;
  const cost_after =
    sumImportAfter * prices.price_in - sumExportAfter * prices.price_out;
  const savings = cost_before - cost_after;

  // peak stats
  const absolute_reduction_kW = Math.max(0, peakBefore_kW - peakAfter_kW);
  const percent_reduction =
    peakBefore_kW > 0 ? (absolute_reduction_kW / peakBefore_kW) * 100 : 0;

  const summary = {
    sumImportBefore,
    sumExportBefore,
    sumImportAfter,
    sumExportAfter,
    cost_before,
    cost_after,
    savings,
    peakBefore_kW,
    peakAfter_kW,
    absolute_reduction_kW,
    percent_reduction,
    peakThreshold_kW,
    intervalsAboveBefore,
    intervalsAboveAfter,
    intervalsTotal: timeseries.length,
  };

  return { timeseries: outSeries, summary };
}
