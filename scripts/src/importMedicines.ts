import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { db, medicinesTable } from "@workspace/db";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const csvPath = resolve(__dirname, "..", "..", "attached_assets", "medicine_dataset_1779206247415.csv");

function parseCSVRow(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function computePrice(numericId: number, therapeuticClass: string): string {
  const priceMap: Record<string, number> = {
    "ANTI INFECTIVES": 350,
    "RESPIRATORY": 220,
    "GASTRO INTESTINAL": 180,
    "CARDIAC": 500,
    "NEURO CNS": 420,
    "PAIN ANALGESICS": 150,
    "DERMA": 280,
    "BLOOD RELATED": 600,
    "UROLOGY": 320,
    "MUSCULO SKELETAL": 250,
    "GYNAECOLOGY": 300,
    "VITAMINS/MINERALS/NUTRIENTS": 450,
    "OPHTHA": 280,
    "NUTRITIONAL PRODUCTS": 400,
  };
  const base = priceMap[therapeuticClass?.trim()?.toUpperCase()] ?? 200;
  const variation = (numericId * 37 + numericId * 7) % 200 - 100;
  return Math.max(30, base + variation).toString();
}

async function main() {
  console.log("Reading CSV from:", csvPath);
  const content = readFileSync(csvPath, "utf-8");
  const lines = content.split("\n").filter((l) => l.trim().length > 0);
  const dataLines = lines.slice(1);
  console.log(`Found ${dataLines.length} records to import`);

  const BATCH_SIZE = 50;
  let imported = 0;
  let skipped = 0;

  for (let i = 0; i < dataLines.length; i += BATCH_SIZE) {
    const batch = dataLines.slice(i, i + BATCH_SIZE);
    const rows: Record<string, string>[] = [];

    for (const line of batch) {
      const cols = parseCSVRow(line);
      if (cols.length < 10) continue;
      const numericId = parseInt(cols[0] ?? "0", 10);
      if (isNaN(numericId) || numericId === 0) continue;

      const therapeuticClass = (cols[56] ?? "").trim();
      const price = computePrice(numericId, therapeuticClass);

      const row: Record<string, string> = {
        id: `csv_${numericId}`,
        name: (cols[1] ?? "").trim(),
        substitute0: (cols[2] ?? "").trim(),
        substitute1: (cols[3] ?? "").trim(),
        substitute2: (cols[4] ?? "").trim(),
        substitute3: (cols[5] ?? "").trim(),
        substitute4: (cols[6] ?? "").trim(),
        chemicalClass: (cols[54] ?? "").trim(),
        habitForming: (cols[55] ?? "").trim(),
        therapeuticClass,
        actionClass: (cols[57] ?? "").trim(),
        price,
      };

      for (let j = 0; j <= 41; j++) {
        row[`sideEffect${j}`] = (cols[7 + j] ?? "").trim();
      }
      for (let j = 0; j <= 4; j++) {
        row[`use${j}`] = (cols[49 + j] ?? "").trim();
      }
      for (let j = 5; j <= 31; j++) {
        row[`use${j}`] = "";
      }

      rows.push(row);
    }

    if (rows.length === 0) continue;

    try {
      await db.insert(medicinesTable).values(rows as never[]).onConflictDoNothing();
      imported += rows.length;
      process.stdout.write(`\rImported ${imported}/${dataLines.length}...`);
    } catch (e) {
      console.error(`\nBatch ${Math.floor(i / BATCH_SIZE) + 1} error:`, e);
      skipped += rows.length;
    }
  }

  console.log(`\nDone! Imported: ${imported}, Skipped/errors: ${skipped}`);
  process.exit(0);
}

main().catch((e) => {
  console.error("Import failed:", e);
  process.exit(1);
});
