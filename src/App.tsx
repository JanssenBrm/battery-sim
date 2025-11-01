import { useState } from "react";
import UploadPanel, { type TimeseriesRow } from "./components/UploadPanel";
import simulateBattery from "./simulateBattery";
import ChartsView from "./components/ChartsView";
import SummaryView from "./components/SummaryView";
import type { BatteryConfig, Prices } from "./components/ControlsPanel";
import ControlsPanel from "./components/ControlsPanel";

function App() {
  const [timeseries, setTimeseries] = useState<TimeseriesRow[] | null>(null);
  const [battery, setBattery] = useState<BatteryConfig>({
    capacity_kWh: 10,
    maxCharge_kW: 5,
    maxDischarge_kW: 5,
    roundTripEff: 1,
    initialSOC_kWh: 0,
    inverterLimit_kW: 5,
    peakCap_kW: 5,
  });
  const [result, setResult] = useState<any>(null);
  const [prices, setPrices] = useState<Prices>({
    price_in: 0.35,
    price_out: 0.1,
  });
  const onRun = () => {
    if (!timeseries)
      return alert(
        "Upload eerst een CSV met kwartierdata (sample meegeleverd)."
      );
    const res = simulateBattery(timeseries, battery, prices);
    setResult(res);
  };

  return (
    <div className="p-10">
      <h1>Batterij Simulator</h1>
      <div className="flex gap-5">
        <div className="flex flex-col max-w-1/4 gap-5">
          <UploadPanel onData={(ts) => setTimeseries(ts)} />
          <ControlsPanel
            battery={battery}
            prices={prices}
            onBatteryChange={setBattery}
            onPricesChange={setPrices}
            onRun={onRun}
          />
        </div>
        <div className="flex flex-1 flex-col gap-5">
          <SummaryView timeseries={timeseries} simulation={result} />
          <ChartsView
            timeseries={timeseries}
            simulation={result}
            battery={battery}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
