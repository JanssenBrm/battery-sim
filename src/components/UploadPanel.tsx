// src/components/UploadPanel.tsx
import Papa from "papaparse";
import { Alert, Button, Input, Spinner } from "@heroui/react";
import { useState } from "react";

export type TimeseriesRow = {
  ts: string; // ISO string
  import_kWh: number;
  export_kWh: number;
};

function parseDutchNumber(s: string | undefined) {
  if (!s) return 0;
  // remove spaces, replace comma with dot, remove quotes
  const cleaned = String(s)
    .replace(/"/g, "")
    .replace(/\s+/g, "")
    .replace(",", ".");
  const v = parseFloat(cleaned);
  return Number.isFinite(v) ? v : 0;
}

function toIsoDate(dmy: string, time: string) {
  // Expect dmy like "27-12-2024" and time like "07:15:00"
  if (!dmy) return "";
  const parts = dmy.split("-");
  if (parts.length !== 3) {
    // fallback: try slash
    const p2 = dmy.split("/");
    if (p2.length === 3) {
      // assume DD/MM/YYYY
      const [dd, mm, yyyy] = p2;
      return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}T${
        time || "00:00:00"
      }`;
    }
    return "";
  }
  const [dd, mm, yyyy] = parts;
  return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}T${
    time || "00:00:00"
  }`;
}

const parseLines = (rows: any[]): TimeseriesRow[] => {
  const map = new Map<string, { import_kWh: number; export_kWh: number }>();
  for (const r of rows) {
    const vanDatum = r["Van (datum)"] ?? r["Van datum"];
    const vanTijd = r["Van (tijdstip)"] ?? r["Van tijdstip"];
    const register = r["Register"];
    const vol = parseDutchNumber(r["Volume"]);
    const iso = toIsoDate(String(vanDatum || ""), String(vanTijd || ""));
    if (!iso || !vol) continue;
    const existing = map.get(iso) ?? { import_kWh: 0, export_kWh: 0 };
    const regStr = String(register || "").toLowerCase();
    if (regStr.includes("afname")) existing.import_kWh += vol;
    else if (regStr.includes("injectie")) existing.export_kWh += vol;
    map.set(iso, existing);
  }
  const result = Array.from(map.entries()).map(([ts, v]) => ({
    ts,
    import_kWh: Number(v.import_kWh.toFixed(6)),
    export_kWh: Number(v.export_kWh.toFixed(6)),
  }));
  console.log("Done", result);
  return result;
};

export default function UploadPanel({
  onData,
}: {
  onData: (ts: TimeseriesRow[]) => void;
}) {
  const [loading, setLoading] = useState<boolean>(false);

  const handleFile = (f: File | null) => {
    if (!f) return;
    setLoading(true);
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      delimiter: ";",
      complete: (res) => {
        setLoading(false);
        onData(parseLines(res.data as any[]));
      },
      error: (err) => {
        setLoading(false);
        console.error("CSV parse error:", err);
        alert("Kon CSV niet verwerken: " + String(err));
      },
    });
  };

  const handleSample = async () => {
    setLoading(true);
    const resp = await fetch("/src/sample.csv");
    const txt = await resp.text();
    Papa.parse(txt, {
      header: true,
      skipEmptyLines: true,
      delimiter: ";",
      complete: (res) => {
        setLoading(false);
        onData(parseLines(res.data as any[]));
      },
      error: (err) => {
        setLoading(false);
        console.error("CSV parse error:", err);
        alert("Kon CSV niet verwerken: " + String(err));
      },
    });
  };

  return (
    <div className="bg-white border-1 border-neutral-200 p-5 rounded-lg flex flex-col gap-2">
      <h3>Export Fluvius</h3>
      <Input
        label="Data"
        placeholder="Upload uw Fluvius data (per 15min)"
        type="file"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        isDisabled={loading}
        endContent={loading && <Spinner color="default" size="sm" />}
      />
      <Alert
        color="primary"
        description={"De data Fluvius moet per kwartier zijn opgedeeld."}
      />
      <Button
        isDisabled={loading}
        onClick={handleSample}
        color="primary"
        className="mt-5 p-2"
      >
        {!loading ? (
          "Laad voorbeeld CSV"
        ) : (
          <Spinner color="default" variant="dots" size="md" />
        )}
      </Button>
    </div>
  );
}
