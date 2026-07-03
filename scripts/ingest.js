// Reads the Pazundaung CSV and bulk-indexes it into OpenSearch.
//
// Usage:
//   OPENSEARCH_URL=https://search.yourdomain.com \
//   OPENSEARCH_USER=searchproxy \
//   OPENSEARCH_PASS=xxxx \
//   node scripts/ingest.js ./Pazundaung_DEEP_SCAN_combined_753_.csv

import { parse } from "csv-parse/sync";
import { readFileSync } from "fs";

const INDEX = "places";
const { OPENSEARCH_URL, OPENSEARCH_USER, OPENSEARCH_PASS } = process.env;
const csvPath = process.argv[2];

if (!OPENSEARCH_URL || !OPENSEARCH_USER || !OPENSEARCH_PASS) {
  console.error("Missing OPENSEARCH_URL / OPENSEARCH_USER / OPENSEARCH_PASS env vars.");
  process.exit(1);
}
if (!csvPath) {
  console.error("Usage: node scripts/ingest.js <path-to-csv>");
  process.exit(1);
}

const auth = Buffer.from(`${OPENSEARCH_USER}:${OPENSEARCH_PASS}`).toString("base64");
const base = OPENSEARCH_URL.replace(/\/$/, "");

function toNumberOrNull(v) {
  if (v === undefined || v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

async function main() {
  const raw = readFileSync(csvPath, "utf-8");
  const rows = parse(raw, { columns: true, skip_empty_lines: true, bom: true });

  console.log(`Loaded ${rows.length} rows from CSV.`);

  const bulkLines = [];
  for (const row of rows) {
    const lat = toNumberOrNull(row.Latitude);
    const lon = toNumberOrNull(row.Longitude);

    const doc = {
      name: row.Name?.trim() || "",
      category: row.Category?.trim() || "Uncategorized",
      address: row.Full_Address?.trim() || "",
      location: lat !== null && lon !== null ? { lat, lon } : null,
      phone: row.Phone?.trim() || null,
      website: row.Website && row.Website !== "N/A" ? row.Website.trim() : null,
      rating: toNumberOrNull(row.Rating),
      review_count: toNumberOrNull(row.Review_Count),
      place_id: row.Place_ID?.trim() || null,
    };

    bulkLines.push(JSON.stringify({ index: { _index: INDEX, _id: doc.place_id || undefined } }));
    bulkLines.push(JSON.stringify(doc));
  }

  const body = bulkLines.join("\n") + "\n";

  const res = await fetch(`${base}/_bulk`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-ndjson",
    },
    body,
  });

  const result = await res.json();
  if (!res.ok || result.errors) {
    const failed = (result.items || []).filter((i) => i.index?.error);
    console.error(`Done with errors. ${failed.length} failed items. First few:`);
    console.error(JSON.stringify(failed.slice(0, 3), null, 2));
    process.exit(1);
  }

  console.log(`Indexed ${rows.length} documents into "${INDEX}" successfully.`);
}

main();
