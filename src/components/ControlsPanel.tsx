import { Button, Input } from "@heroui/react";

export type BatteryConfig = {
  capacity_kWh: number;
  maxCharge_kW: number;
  maxDischarge_kW: number;
  roundTripEff: number;
  initialSOC_kWh: number;
  inverterLimit_kW: number;
  peakCap_kW?: number;
};

export type Prices = { price_in: number; price_out: number };

const ControlsPanel = ({
  battery,
  prices,
  onBatteryChange,
  onPricesChange,
  onRun,
}: {
  battery: BatteryConfig;
  prices: Prices;
  strategy: string;
  onBatteryChange: (b: BatteryConfig) => void;
  onPricesChange: (p: Prices) => void;
  onRun: () => void;
}) => {
  return (
    <div className="flex flex-col gap-5">
      <div className="bg-white border-1 border-neutral-200 p-5 rounded-lg flex flex-col gap-5">
        <h3>Eigenschappen Batterij</h3>
        <Input
          label="Capaciteit"
          type="number"
          defaultValue={battery.capacity_kWh.toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              capacity_kWh: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">kWh</span>
            </div>
          }
        />
        <Input
          label="Maximum Laad Vermogen"
          type="number"
          defaultValue={battery.maxCharge_kW.toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              maxCharge_kW: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">kWh</span>
            </div>
          }
        />
        <Input
          label="Maximum Ontlaad Vermogen"
          type="number"
          defaultValue={battery.maxDischarge_kW.toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              maxDischarge_kW: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">kWh</span>
            </div>
          }
        />
        <Input
          label="Round-trip Efficiëntie"
          type="number"
          step="0.1"
          defaultValue={(battery.roundTripEff * 100).toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              roundTripEff: parseFloat(e.target.value) / 100 || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
        <Input
          label="Initiële Laadstatus"
          type="number"
          defaultValue={(
            (battery.initialSOC_kWh / battery.capacity_kWh) *
            100
          ).toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              initialSOC_kWh:
                (parseFloat(e.target.value) / 100) * battery.capacity_kWh || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">%</span>
            </div>
          }
        />
        <Input
          label="Limiet Omvormer"
          type="number"
          defaultValue={battery.inverterLimit_kW.toFixed(2)}
          onChange={(e) =>
            onBatteryChange({
              ...battery,
              inverterLimit_kW: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">kW</span>
            </div>
          }
        />
        <h3>Prijzen</h3>
        <Input
          label="Afname"
          type="number"
          step="0.01"
          defaultValue={prices.price_in.toFixed(2)}
          onChange={(e) =>
            onPricesChange({
              ...prices,
              price_in: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">€/kWh</span>
            </div>
          }
        />
        <Input
          label="Injectie"
          type="number"
          step="0.01"
          defaultValue={prices.price_out.toFixed(2)}
          onChange={(e) =>
            onPricesChange({
              ...prices,
              price_out: parseFloat(e.target.value) || 0,
            })
          }
          endContent={
            <div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">€/kWh</span>
            </div>
          }
        />
        <Button color="primary" onClick={onRun}>
          Simuleer
        </Button>
      </div>
    </div>
  );
};

export default ControlsPanel;
