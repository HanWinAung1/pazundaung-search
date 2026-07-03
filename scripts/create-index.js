// Creates (or recreates) the "places" index with a mapping tuned for
// this dataset: autocomplete on name, exact-match facets on category,
// and a geo_point for map-based queries later if you want them.
//
// Usage:
//   OPENSEARCH_URL=https://search.yourdomain.com \
//   OPENSEARCH_USER=searchproxy \
//   OPENSEARCH_PASS=xxxx \
//   node scripts/create-index.js

const INDEX = "places";

const { OPENSEARCH_URL, OPENSEARCH_USER, OPENSEARCH_PASS } = process.env;

if (!OPENSEARCH_URL || !OPENSEARCH_USER || !OPENSEARCH_PASS) {
  console.error("Missing OPENSEARCH_URL / OPENSEARCH_USER / OPENSEARCH_PASS env vars.");
  process.exit(1);
}

const auth = Buffer.from(`${OPENSEARCH_USER}:${OPENSEARCH_PASS}`).toString("base64");

const mapping = {
  settings: {
    analysis: {
      tokenizer: {
        autocomplete_tokenizer: {
          type: "edge_ngram",
          min_gram: 2,
          max_gram: 15,
          token_chars: ["letter", "digit"],
        },
      },
      analyzer: {
        autocomplete: {
          type: "custom",
          tokenizer: "autocomplete_tokenizer",
          filter: ["lowercase"],
        },
        autocomplete_search: {
          type: "custom",
          tokenizer: "standard",
          filter: ["lowercase"],
        },
      },
    },
  },
  mappings: {
    properties: {
      name: {
        type: "text",
        analyzer: "autocomplete",
        search_analyzer: "autocomplete_search",
        fields: { raw: { type: "keyword" } },
      },
      category: {
        type: "text",
        fields: { raw: { type: "keyword" } },
      },
      address: { type: "text" },
      location: { type: "geo_point" },
      phone: { type: "keyword" },
      website: { type: "keyword" },
      rating: { type: "float" },
      review_count: { type: "integer" },
      place_id: { type: "keyword" },
    },
  },
};

async function main() {
  const base = OPENSEARCH_URL.replace(/\/$/, "");

  // Drop existing index if present, so this script is safe to re-run.
  await fetch(`${base}/${INDEX}`, {
    method: "DELETE",
    headers: { Authorization: `Basic ${auth}` },
  });

  const res = await fetch(`${base}/${INDEX}`, {
    method: "PUT",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(mapping),
  });

  const body = await res.json();
  if (!res.ok) {
    console.error("Failed to create index:", body);
    process.exit(1);
  }
  console.log(`Index "${INDEX}" created.`, body);
}

main();
