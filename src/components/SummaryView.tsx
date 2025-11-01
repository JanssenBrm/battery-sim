// src/components/SummaryView.tsx
import React from "react";
import type { TimeseriesRow } from "./UploadPanel";
import { Alert, Card, CardBody, CardHeader } from "@heroui/react";
import { GiElectric } from "react-icons/gi";
import { IoSunny } from "react-icons/io5";
import { TbPigMoney } from "react-icons/tb";
import clsx from "clsx";

export default function SummaryView({
  timeseries,
  simulation,
}: {
  timeseries: TimeseriesRow[] | null;
  simulation: any;
}) {
  if (!timeseries) return null;
  if (!simulation)
    return (
      <div>
        <Alert
          color="primary"
          title="Simulatie"
          description={
            <span>
              Klik <b>Simuleer</b> om de simulatie te starten.
            </span>
          }
        ></Alert>
      </div>
    );

  const s = simulation.summary;

  // Convert interval counts to hours (each interval = 15 min => 0.25 uur)
  const hoursAboveBefore = s.intervalsAboveBefore * 0.25;
  const hoursAboveAfter = s.intervalsAboveAfter * 0.25;

  const importDiff = s.sumImportAfter - s.sumImportBefore;
  const exportDiff = s.sumExportAfter - s.sumExportBefore;

  const savings = s.cost_after - s.cost_before;

  return (
    <div className="rounded-lg flex flex-col gap-5">
      <div className="w-full flex gap-5">
        <Card className="flex-1 pr-3 border-1 border-neutral-200" shadow="none">
          <CardBody>
            <div className="flex gap-3 items-center">
              <GiElectric size={32} />
              <div className="flex flex-col flex-1">
                <span className="text-[10px] text-gray-400 uppercase">
                  Afname (kWh)
                </span>
                <span className="font-bold text-lg">
                  {s.sumImportAfter.toFixed(2)}
                </span>
                <span className="text-small text-gray-500">
                  {s.sumImportBefore.toFixed(2)}
                </span>
              </div>
              <div
                className={clsx("text-lg", {
                  "text-green-500": importDiff < 0,
                  "text-red-500": importDiff > 0,
                })}
              >
                {((importDiff / s.sumImportBefore) * 100).toFixed(0)}%
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="flex-1 pr-3 border-1 border-neutral-200" shadow="none">
          <CardBody>
            <div className="flex gap-3 items-center">
              <IoSunny size={32} />
              <div className="flex flex-col flex-1">
                <span className="text-[10px] text-gray-400 uppercase">
                  Injectie (kWh)
                </span>
                <span className="font-bold text-lg">
                  {s.sumExportAfter.toFixed(2)}
                </span>
                <span className="text-small text-gray-500">
                  {s.sumExportBefore.toFixed(2)}
                </span>
              </div>
              <div
                className={clsx("text-lg", {
                  "text-green-500": exportDiff < 0,
                  "text-red-500": exportDiff > 0,
                })}
              >
                {((exportDiff / s.sumExportBefore) * 100).toFixed(0)}%
              </div>
            </div>
          </CardBody>
        </Card>
        <Card className="flex-1 pr-3 border-1 border-neutral-200" shadow="none">
          <CardBody>
            <div className="flex gap-3 items-center">
              <TbPigMoney size={32} />
              <div className="flex flex-col flex-1">
                <span className="text-[10px] text-gray-400 uppercase">
                  Kosten
                </span>
                <span className="font-bold text-lg">
                  €{s.cost_after.toFixed(2)}
                </span>
                <span className="text-small text-gray-500">
                  €{s.cost_before.toFixed(2)}
                </span>
              </div>
              <div
                className={clsx("text-lg", {
                  "text-green-500": savings < 0,
                  "text-red-500": savings > 0,
                })}
              >
                €{savings.toFixed(2)}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
      <Card className="border-1 border-neutral-200 p-3" shadow="none">
        <CardHeader>
          <h4>Piekverbruik</h4>
        </CardHeader>
        <CardBody>
          <div className="flex">
            <div className="flex-1 flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase">
                Voor batterij
              </span>
              <span className="text-xl font-bold">
                {s.peakBefore_kW.toFixed(2)} kW
              </span>
              <span className="text-sm text-gray-400">
                Uren boven {s.peakThreshold_kW} kW: {hoursAboveBefore}h
              </span>
            </div>
            <div className="flex-1 flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase">
                Na batterij
              </span>
              <span className="text-xl font-bold">
                {s.peakAfter_kW.toFixed(2)} kW
              </span>
              <span className="text-sm text-gray-400">
                Uren boven {s.peakThreshold_kW} kW: {hoursAboveAfter}h
              </span>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
